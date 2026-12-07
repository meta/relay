/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

// Marks the output of a server process failure (see rscClient.js).
const FATAL = 'RELAY_E2E_FATAL ';

/**
 * The reference host for Server Component fixtures: an App Router-like
 * framework in two processes, started by src/rsc/rscClient.js with
 *
 *   node --conditions=react-server referenceHost.server.js '{"layer":"rsc",...}'
 *   node referenceHost.server.js '{"layer":"ssr",...}'
 *
 * The RSC process runs React's server build. It answers
 * - `GET /page?<search>`: the fixture's `Page` Server Component with
 *   `{searchParams}`, rendered to a React Flight stream;
 * - `POST /graphql`: an operation against the fixture's Grats schema, one
 *   JSON payload per line;
 * - `POST /__release?gate=<name>`: opens a gate (test control).
 *
 * The SSR process runs the client build. `GET /?<search>` fetches the page's
 * Flight stream, renders it to HTML with react-dom/server, and answers a
 * document carrying that HTML and, inline, the Flight stream to hydrate it
 * with, the way a framework embeds the RSC payload in the page. Suspense
 * boundaries that complete after the HTML was sent stream in after it, as
 * react-dom/server writes them.
 */

const {AsyncLocalStorage} = require('async_hooks');
const http = require('http');
const path = require('path');
const {StringDecoder} = require('string_decoder');

const E2E_NODE_MODULES = path.resolve(__dirname, '..', '..', 'node_modules');

function interopDefault(module) {
  return module != null && module.__esModule ? module.default : module;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

function listen(handler) {
  const server = http.createServer((req, res) => {
    Promise.resolve(handler(req, res, new URL(req.url, 'http://localhost')))
      .catch(error => {
        console.error(String(error?.stack ?? error));
        if (!res.headersSent) {
          res.writeHead(500);
        }
        res.end();
      });
  });
  return new Promise(resolve =>
    server.listen(0, '127.0.0.1', () => resolve(server.address().port)),
  );
}

async function startRscServer({fixtureDir, host}) {
  if (host !== 'nextjs' && host !== 'cometjs') {
    throw new Error(`relay-e2e-test: unknown RSC host "${host}".`);
  }
  const React = require('react');
  const {renderToPipeableStream} = require('react-server-dom-webpack/server.node');
  const {Environment, RecordSource, Store} = require('relay-runtime');
  const {createServerEnvironment} = require('react-relay/rsc_EXPERIMENTAL');
  const {gratsNetwork: plainGratsNetwork} = require(path.join(fixtureDir, 'GratsNetwork.ts'));
  const runID = path.basename(fixtureDir);
  // Persisted operations, and the server
  // requests of client-rooted RSC operations.
  const fs = require('fs');
  const generatedDir = path.join(fixtureDir, 'template', '__generated__');
  const persistedFile = path.join(fixtureDir, 'template', 'persisted-queries.json');
  const persisted = fs.existsSync(persistedFile)
    ? JSON.parse(fs.readFileSync(persistedFile, 'utf-8'))
    : {};
  const {Network} = require('relay-runtime');
  const {Observable: RelayObservable} = require('relay-runtime');
  const gratsNetwork = Network.create((params, variables, cacheConfig) => {
    const upstream = plainGratsNetwork.execute(
      params.text == null && params.id != null
        ? {...params, text: persisted[params.id]}
        : params,
      variables,
      cacheConfig,
    );
    // Test observation, for client-rooted operations only: an upstream
    // unsubscribed before it completed, and any payload it produced after.
    if (!fs.existsSync(path.join(generatedDir, `${params.name}$serverRequest.graphql.ts`))) {
      return upstream;
    }
    return RelayObservable.create(sink => {
      let finished = false;
      let cancelled = false;
      const subscription = upstream.subscribe({
        next: payload => {
          if (cancelled) {
            // eslint-disable-next-line no-console
            console.log(`upstream payload after cancel (${params.name}), dropped`);
          } else {
            sink.next(payload);
          }
        },
        error: error => {
          finished = true;
          sink.error(error);
        },
        complete: () => {
          finished = true;
          if (cancelled) {
            // eslint-disable-next-line no-console
            console.log(`upstream completed after cancel (${params.name})`);
          }
          sink.complete();
        },
      });
      return () => {
        if (!finished && !cancelled) {
          cancelled = true;
          // eslint-disable-next-line no-console
          console.log(`upstream unsubscribed before completion (${params.name})`);
        }
        subscription.unsubscribe();
      };
    });
  });

  // The normalizations of `@module` selections, which module providers load.
  const providerModules = new Map();
  const operationLoader = {
    get: reference => providerModules.get(reference) ?? null,
    async load(reference) {
      const operation = interopDefault(await reference());
      providerModules.set(reference, operation);
      return operation;
    },
  };
  // The config of each request's Environment: Relay adds the `rsc` handle of
  // RSC fields and a new Store.
  const environmentConfig = {network: gratsNetwork, operationLoader};
  // `nextjs` creates one server environment and lets React.cache scope its
  // Relay Environment to the request. `cometjs` owns request state: it
  // creates a server environment per request.
  const sharedServerEnvironment = createServerEnvironment(environmentConfig);
  const requestServerEnvironment = new AsyncLocalStorage();
  function getServerEnvironmentMethod(name) {
    const serverEnvironment =
      host === 'nextjs'
        ? sharedServerEnvironment
        : requestServerEnvironment.getStore();
    if (typeof serverEnvironment?.[name] !== 'function') {
      throw new Error(
        `relay-e2e-test: ${name}() is not available yet: the server ` +
          "environment from react-relay/rsc_EXPERIMENTAL's " +
          'createServerEnvironment() has no such method.',
      );
    }
    return serverEnvironment[name];
  }

  const gates = new Map();
  function getGate(name) {
    if (!gates.has(name)) {
      let open;
      const opened = new Promise(resolve => {
        open = resolve;
      });
      gates.set(name, {open, opened});
    }
    return gates.get(name);
  }

  // What the fixture-facing API (RelayRscHost.ts) calls.
  globalThis.__RELAY_E2E_RSC_SERVER_HOST__ = {
    serverQuery: (query, variables, options) =>
      getServerEnvironmentMethod('serverQuery')(query, variables, options),
    useServerFragment: (fragment, fragmentRef) =>
      getServerEnvironmentMethod('useServerFragment')(fragment, fragmentRef),
    waitForGate: name => getGate(name).opened,
  };

  // Every module is its own chunk. React Flight's browser client caches
  // loaded chunks for the life of the page, and one jest worker runs many
  // fixtures whose module ids coincide, so a chunk id names its run too.
  const clientManifest = new Proxy(
    {},
    {
      get: (_target, id) =>
        typeof id === 'string' && !id.includes('#')
          ? {id, chunks: [`${id}@${runID}`, ''], name: '*'}
          : undefined,
    },
  );

  function renderPage(res, url) {
    const Page = interopDefault(
      require(path.join(fixtureDir, 'template', 'Page.tsx')),
    );
    res.writeHead(200, {'content-type': 'text/x-component'});
    renderToPipeableStream(
      React.createElement(Page, {
        searchParams: Object.fromEntries(url.searchParams),
      }),
      clientManifest,
      {onError: error => console.error(String(error?.message ?? error))},
    ).pipe(res);
  }

  // The server requests by persisted ID: the only identity a request names.
  let registry = null;
  function getServerRequest(id) {
    if (registry == null) {
      registry = new Map();
      if (fs.existsSync(generatedDir)) {
        fs.readdirSync(generatedDir)
          .filter(file => file.endsWith('$serverRequest.graphql.ts'))
          .forEach(file => {
            const request = interopDefault(require(path.join(generatedDir, file)));
            registry.set(request.params.id, request);
          });
      }
    }
    return id == null ? null : registry.get(id);
  }

  async function executeRscOperation(req, res) {
    const {id, name, variables} = JSON.parse(await readBody(req));
    const serverRequest = getServerRequest(id);
    if (host !== 'cometjs' || serverRequest == null || serverRequest.params.name !== name) {
      res
        .writeHead(400, {'content-type': 'text/plain'})
        .end(`unknown RSC operation ${String(id)} (${name})`);
      return;
    }
    const clientRequest = interopDefault(
      require(path.join(generatedDir, `${name}.graphql.ts`)),
    );
    const {executeClientOperation} = require(
      'react-relay/relay-hooks/rsc/executeClientOperation',
    );
    // The execution starts here, once per request, outside any render, so a
    // render retry can never execute the operation again.
    const environment = getServerEnvironmentMethod('getEnvironment')();
    const controller = new AbortController();
    if (process.env.RELAY_E2E_LOG_TRANSPORT === '1') {
      // eslint-disable-next-line no-console
      res.on('finish', () => console.log(`client-rooted response finished (${name})`));
    }
    res.on('close', () => {
      if (!res.writableFinished) {
        // eslint-disable-next-line no-console
        console.log(`client-rooted operation aborted by the client (${name})`);
        controller.abort();
      }
    });
    const head = executeClientOperation(
      environment,
      serverRequest,
      clientRequest,
      variables ?? {},
      {signal: controller.signal},
    );
    if (process.env.RELAY_E2E_LOG_TRANSPORT === '1') {
      // Test observation: when the payload chain ends, vs the response.
      (async () => {
        let link = await head;
        while (link != null) {
          link = await link.next;
        }
        // eslint-disable-next-line no-console
        console.log(`client-rooted payload chain ended (${name})`);
      // eslint-disable-next-line no-console
      })().catch(error => console.log(`client-rooted payload chain failed (${name}): ${error.message}`));
    }
    res.writeHead(200, {'content-type': 'text/x-component'});
    const {abort, pipe} = renderToPipeableStream(
      React.createElement('relay-operation', {head}),
      clientManifest,
      {
        onError: error => {
          if (!controller.signal.aborted) {
            console.error(String(error?.message ?? error));
          }
        },
      },
    );
    controller.signal.addEventListener('abort', () => abort(), {once: true});
    pipe(res);
  }

  async function executeGraphQL(req, res) {
    const {name, query, id, variables} = JSON.parse(await readBody(req));
    res.writeHead(200, {'content-type': 'application/x-ndjson'});
    gratsNetwork
      .execute(
        {cacheID: name, id: id ?? null, metadata: {}, name, operationKind: 'query', text: query},
        variables,
        {},
      )
      .subscribe({
        next: payload => res.write(JSON.stringify(payload) + '\n'),
        // The response is already a 200 and may have sent payloads: log the
        // failure, so it shows in the fixture's `## Server Console`.
        error: error => {
          const message = String(error?.message ?? error);
          console.error(`POST /graphql ${name} failed: ${message}`);
          res.end(JSON.stringify({errors: [{message}]}) + '\n');
        },
        complete: () => res.end(),
      });
  }

  return listen(async (req, res, url) => {
    if (req.method === 'GET' && url.pathname === '/page') {
      const serverEnvironment =
        host === 'cometjs' ? createServerEnvironment(environmentConfig) : null;
      requestServerEnvironment.run(serverEnvironment, () =>
        renderPage(res, url),
      );
    } else if (
      req.method === 'POST' &&
      url.pathname === '/graphql' &&
      (req.headers.accept ?? '').includes('text/x-component')
    ) {
      // Outside a React render, `React.cache` does not scope an Environment
      // to the request: the request keeps its first one.
      let requestEnvironment = null;
      requestServerEnvironment.run(
        createServerEnvironment(config => {
          requestEnvironment ??= new Environment({
            ...config,
            ...environmentConfig,
            isServer: true,
            store: new Store(new RecordSource()),
          });
          return requestEnvironment;
        }),
        () => executeRscOperation(req, res),
      );
    } else if (req.method === 'POST' && url.pathname === '/graphql') {
      await executeGraphQL(req, res);
    } else if (req.method === 'POST' && url.pathname === '/__release') {
      getGate(url.searchParams.get('gate')).open();
      res.writeHead(204).end();
    } else {
      res.writeHead(404).end();
    }
  });
}

async function startSsrServer({fixtureDir, flushOnShell, rscOrigin}) {
  const React = require('react');
  const {renderToPipeableStream} = require('react-dom/server');
  const {createFromNodeStream} = require(
    path.join(E2E_NODE_MODULES, 'react-server-dom-webpack/client.node'),
  );
  const {Environment, Network, Observable, RecordSource, Store} =
    require('relay-runtime');
  const {RscRoot} = require('./RscRoot');
  const {
    fromClientModuleId,
    isRscOperation,
    postGraphQL,
    postRscOperation,
  } = require('./wireProtocol');

  // Client modules load synchronously here, from the same files the browser
  // realm loads.
  global.__webpack_chunk_load__ = () => Promise.resolve();
  global.__webpack_require__ = id => require(fromClientModuleId(fixtureDir, id));
  const serverConsumerManifest = {
    moduleLoading: null,
    serverModuleMap: null,
    moduleMap: new Proxy(
      {},
      {get: (_, id) => new Proxy({}, {get: (__, name) => ({id, chunks: [], name})})},
    ),
  };

  // The normalizations of `@module` selections, which module providers load.
  const providerModules = new Map();
  const operationLoader = {
    get: reference => providerModules.get(reference) ?? null,
    async load(reference) {
      const operation = interopDefault(await reference());
      providerModules.set(reference, operation);
      return operation;
    },
  };

  // A Relay Environment per request. Any operation it sends is logged, so a
  // fixture's snapshot shows a server-side render that fetched.
  function createEnvironment() {
    const fetchFn = (params, variables) =>
      Observable.create(sink => {
        console.debug(`POST /graphql ${params.name}`);
        if (isRscOperation(fixtureDir, params.name)) {
          return postRscOperation(`${rscOrigin}/graphql`, params, variables, sink, stream =>
            createFromNodeStream(stream, serverConsumerManifest),
          );
        }
        postGraphQL(`${rscOrigin}/graphql`, params, variables, {
          onPayload: payload => sink.next(payload),
        }).then(
          () => sink.complete(),
          error => sink.error(error),
        );
      });
    const environment = new Environment({
      isServer: true,
      network: Network.create(fetchFn),
      operationLoader,
      store: new Store(new RecordSource(), {operationLoader}),
    });
    // Client components read the fragment references server components hand
    // them: the app's opt-in, where it creates the Environment. Relay never
    // asks a server rendering to render again (`isServer`).
    require('react-relay/rsc-client_EXPERIMENTAL').installRelayHandoff(
      environment,
      {useRefresh: () => () => {}},
    );
    return environment;
  }

  return listen((req, res, url) => {
    http.get(`${rscOrigin}/page${url.search}`, flight => {
      res.writeHead(200, {'content-type': 'text/html; charset=utf-8'});
      const decoder = new StringDecoder('utf8');
      const beforeShell = [];
      let shellSent = false;
      let flightEnded = false;
      let htmlEnded = false;
      // The document ends once; nothing is written after that (a failed
      // render can end it while Flight data is still arriving).
      let documentEnded = false;
      // A response error is a harness failure: report it, so the test fails.
      res.on('error', error => {
        console.error(`${FATAL}response error: ${String(error?.message ?? error)}`);
      });
      const write = text => {
        if (!documentEnded) {
          res.write(text);
        }
      };
      const endDocument = () => {
        if (!documentEnded && shellSent && flightEnded && htmlEnded) {
          documentEnded = true;
          res.end('</body></html>');
        }
      };
      const writeFlight = text =>
        write(
          `<script>self.__FLIGHT__.push(${JSON.stringify(text).replace(/</g, '\\u003c')})</script>`,
        );
      flight.on('data', chunk => {
        const text = decoder.write(chunk);
        if (shellSent) {
          writeFlight(text);
        } else {
          beforeShell.push(text);
        }
      });
      flight.on('end', () => {
        flightEnded = true;
        endDocument();
      });
      // A Flight stream error (e.g. the RSC process exiting mid-response) is
      // a harness failure too: report it, and end the document rather than
      // leave the page loading.
      flight.on('error', error => {
        console.error(`${FATAL}Flight stream error: ${String(error?.message ?? error)}`);
        if (!documentEnded) {
          documentEnded = true;
          res.end();
        }
      });

      // react-dom/server's destination. Each flush is complete HTML: the
      // first is the page, later ones complete Suspense boundaries.
      let html = '';
      const htmlDecoder = new TextDecoder();
      const destination = {
        write(chunk) {
          html +=
            typeof chunk === 'string'
              ? chunk
              : htmlDecoder.decode(chunk, {stream: true});
          return true;
        },
        flush() {
          if (shellSent) {
            write(html);
            html = '';
          }
        },
        end() {
          htmlEnded = true;
          destination.flush();
          endDocument();
        },
        // react-dom/server destroys the destination when the render fails.
        destroy() {
          htmlEnded = true;
          endDocument();
        },
        on() {},
      };
      // A failed shell sends no HTML: the browser renders the page itself.
      function sendShell(failed) {
        if (shellSent) {
          return;
        }
        shellSent = true;
        htmlEnded ||= failed;
        write(
          '<!DOCTYPE html><html><body>' +
            (failed
              ? '<div id="root" data-client-render></div>'
              : `<div id="root">${html}</div>`) +
            '<!--shell--><script>self.__FLIGHT__=[]</script>',
        );
        html = '';
        beforeShell.forEach(writeFlight);
        endDocument();
      }

      // The HTML is the complete render, unless the fixture holds part of the
      // page behind a gate: then it is the shell, with fallbacks for the
      // boundaries still pending.
      const {pipe} = renderToPipeableStream(
        React.createElement(RscRoot, {
          environment: createEnvironment(),
          initialResponse: createFromNodeStream(flight, serverConsumerManifest),
        }),
        {
          [flushOnShell ? 'onShellReady' : 'onAllReady']() {
            pipe(destination);
            sendShell(false);
          },
          onShellError: () => sendShell(true),
          onError: error => console.error(String(error?.message ?? error)),
        },
      );
    }).on('error', error => {
      // The RSC process could not be reached: a harness failure.
      console.error(`${FATAL}Flight request error: ${String(error?.message ?? error)}`);
      if (!res.headersSent) {
        res.writeHead(502);
        res.end();
      }
    });
  });
}

if (require.main === module) {
  // Relay's sources read `__DEV__`, as in the jest realm (jest-setup.js).
  global.__DEV__ = true;
  const options = JSON.parse(process.argv[2]);
  require('./serverModuleLoader').installServerModuleLoader({
    clientReferences: options.layer === 'rsc',
    fixtureDir: options.fixtureDir,
  });
  (options.layer === 'rsc' ? startRscServer : startSsrServer)(options).then(
    port => process.send({type: 'ready', port}),
    error => {
      process.send({type: 'failed', message: String(error?.stack ?? error)});
      process.exit(1);
    },
  );
  process.on('disconnect', () => process.exit(0));
  // A crash of this process fails the fixture (see rscClient.js); a handled
  // application error, whatever its message, does not.
  process.on('uncaughtException', error => {
    console.error(`${FATAL}uncaughtException: ${String(error?.message ?? error)}`);
    process.exitCode = 1;
  });
  process.on('unhandledRejection', error => {
    console.error(`${FATAL}unhandledRejection: ${String(error?.message ?? error)}`);
    process.exitCode = 1;
  });
}
