/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const {isHydrated} = require('../src/rsc/isHydrated');
const React = require('react');
const ReactDOM = require('react-dom');
const {hydrateRoot} = require('react-dom/client');
const {renderToString} = require('react-dom/server');

global.IS_REACT_ACT_ENVIRONMENT = true;

// A team page: its heading, then a member's name in a Suspense boundary that
// suspends until `name` resolves.
function Name({name}) {
  return React.createElement('p', null, React.use(name));
}
function Team({name}) {
  return React.createElement(
    'main',
    null,
    React.createElement('h1', null, 'Team'),
    React.createElement(
      React.Suspense,
      {fallback: React.createElement('p', null, 'Loading')},
      React.createElement(Name, {name}),
    ),
  );
}

function pending() {
  let resolve = () => {};
  const promise = new Promise(settle => {
    resolve = settle;
  });
  return {promise, resolve};
}

let container;
let root = null;
beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
});
afterEach(async () => {
  const mounted = root;
  root = null;
  if (mounted != null) {
    await React.act(async () => mounted.unmount());
  }
  container.remove();
});

test('a completed boundary counts until React hydrates its content', async () => {
  container.innerHTML =
    '<main><h1>Team</h1><!--$--><p>Ada</p><!--/$--></main>';
  expect(isHydrated(container)).toBe(false);

  const name = pending();
  await React.act(async () => {
    root = hydrateRoot(container, React.createElement(Team, {name: name.promise}));
  });
  // The heading is hydrated; the boundary waits for its data.
  expect(Object.keys(container.querySelector('h1') ?? {})).toEqual(
    expect.arrayContaining([expect.stringMatching(/^__reactFiber\$/)]),
  );
  expect(isHydrated(container)).toBe(false);

  await React.act(async () => name.resolve('Ada'));
  expect(isHydrated(container)).toBe(true);

  // If react-dom renamed the fiber property, nothing would read as hydrated.
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_ALL);
  for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
    Object.keys(node)
      .filter(key => key.startsWith('__reactFiber$'))
      .forEach(key => {
        delete node[key];
      });
  }
  expect(isHydrated(container)).toBe(false);
});

test('markup React passes over in the root does not count when all it has hydrated is a pending boundary', async () => {
  container.innerHTML =
    '<link rel="preload" href="/font.woff2" as="font" crossorigin=""/><!--$?--><template id="B:0"></template><p>Loading</p><!--/$-->';
  expect(isHydrated(container)).toBe(false);
  await React.act(async () => {
    root = hydrateRoot(
      container,
      React.createElement(
        React.Suspense,
        {fallback: React.createElement('p', null, 'Loading')},
        React.createElement(Name, {name: pending().promise}),
      ),
    );
  });
  expect(isHydrated(container)).toBe(true);
});

test("the root's own elements count until its hydration commits", async () => {
  // No boundary: the root suspends after hydrating the heading.
  container.innerHTML =
    '<link rel="preload" href="/font.woff2" as="font" crossorigin=""/><h1>Team</h1><p>Ada</p>';
  const name = pending();
  await React.act(async () => {
    root = hydrateRoot(
      container,
      React.createElement(
        React.Fragment,
        null,
        React.createElement('h1', null, 'Team'),
        React.createElement(Name, {name: name.promise}),
      ),
    );
  });
  expect(Object.keys(container.querySelector('h1') ?? {})).toEqual(
    expect.arrayContaining([expect.stringMatching(/^__reactFiber\$/)]),
  );
  expect(isHydrated(container)).toBe(false);
  await React.act(async () => name.resolve('Ada'));
  expect(isHydrated(container)).toBe(true);
});

test('a boundary the server has not completed does not count', async () => {
  container.innerHTML =
    '<main><h1>Team</h1><!--$?--><template id="B:0"></template><p>Loading</p><!--/$--></main>';
  await React.act(async () => {
    root = hydrateRoot(
      container,
      React.createElement(Team, {name: pending().promise}),
    );
  });
  expect(container.querySelector('p')?.textContent).toBe('Loading');
  expect(isHydrated(container)).toBe(true);
});

test('the markup of `dangerouslySetInnerHTML` does not count', async () => {
  container.innerHTML =
    '<main><h1>Team</h1><div><span>Notes</span></div></main>';
  await React.act(async () => {
    root = hydrateRoot(
      container,
      React.createElement(
        'main',
        null,
        React.createElement('h1', null, 'Team'),
        React.createElement('div', {
          dangerouslySetInnerHTML: {__html: '<span>Notes</span>'},
        }),
      ),
    );
  });
  expect(isHydrated(container)).toBe(true);
});

test('with `{__html: null}`, the children React renders still count', async () => {
  container.innerHTML =
    '<main><div><!--$--><p>Ada</p><!--/$--></div></main>';
  const name = pending();
  await React.act(async () => {
    root = hydrateRoot(
      container,
      React.createElement(
        'main',
        null,
        React.createElement(
          'div',
          {dangerouslySetInnerHTML: {__html: null}},
          React.createElement(
            React.Suspense,
            {fallback: React.createElement('p', null, 'Loading')},
            React.createElement(Name, {name: name.promise}),
          ),
        ),
      ),
    );
  });
  // The div is hydrated; the boundary in it waits for its data.
  expect(isHydrated(container)).toBe(false);
  await React.act(async () => name.resolve('Ada'));
  expect(isHydrated(container)).toBe(true);
});

test('markup React passes over does not count: resources, preloads, the form replay script and server function inputs', async () => {
  // A preload, a stylesheet and a `<style>` with a precedence and an async
  // script, which react-dom/server writes in the root ahead of the page, and a
  // form with a client action, after which it writes its form replay script.
  function Page() {
    ReactDOM.preload('/font.woff2', {as: 'font', crossOrigin: ''});
    return React.createElement(
      'main',
      null,
      React.createElement('link', {
        href: '/team.css',
        precedence: 'default',
        rel: 'stylesheet',
      }),
      React.createElement(
        'style',
        {href: 'team-inline', precedence: 'default'},
        'h1{}',
      ),
      React.createElement('script', {async: true, src: '/team.js'}),
      React.createElement(
        'form',
        {action: () => {}},
        React.createElement('button', null, 'Join'),
      ),
    );
  }
  // The hidden input react-dom/server adds to a form whose action is a
  // server function.
  container.innerHTML = renderToString(React.createElement(Page)).replace(
    '<button>',
    '<input type="hidden" name="$ACTION_ID_1"/><button>',
  );
  expect(container.firstElementChild?.nodeName).not.toBe('MAIN');
  expect(container.lastElementChild?.textContent).toMatch(
    /^addEventListener\("submit",/,
  );
  const errors = [];
  await React.act(async () => {
    root = hydrateRoot(container, React.createElement(Page), {
      onRecoverableError: error => errors.push(error),
    });
  });
  // Hydrated, not rendered again on the client.
  expect(errors).toEqual([]);
  expect(isHydrated(container)).toBe(true);
});

// Renders `children` once `ready` resolves.
function Gate({children, ready}) {
  React.use(ready);
  return children;
}

test.each([
  ['a plain `<style>`', '<style>h1{}</style>', React.createElement('style', null, 'h1{}')],
  [
    'a `<style>` with a `data-precedence` attribute',
    '<style data-precedence="default">h1{}</style>',
    React.createElement('style', {'data-precedence': 'default'}, 'h1{}'),
  ],
  [
    'an inline script like the form replay script',
    '<script>addEventListener("submit",function(){})</script>',
    React.createElement('script', null, 'addEventListener("submit",function(){})'),
  ],
  [
    'a hidden input',
    '<input type="hidden" name="team" value="7"/>',
    React.createElement('input', {name: 'team', type: 'hidden', value: '7'}),
  ],
  [
    'a hidden input named like a server function field',
    '<input type="hidden" name="$ACTION_ID_1" value="7"/>',
    React.createElement('input', {name: '$ACTION_ID_1', type: 'hidden', value: '7'}),
  ],
])('%s React renders counts', async (_kind, markup, element) => {
  // Directly in the root, in a boundary that waits for its data.
  container.innerHTML = `<!--$-->${markup}<!--/$--><h1>Team</h1>`;
  const ready = pending();
  await React.act(async () => {
    root = hydrateRoot(
      container,
      React.createElement(
        React.Fragment,
        null,
        React.createElement(
          React.Suspense,
          {fallback: null},
          React.createElement(Gate, {ready: ready.promise}, element),
        ),
        React.createElement('h1', null, 'Team'),
      ),
    );
  });
  expect(isHydrated(container)).toBe(false);
  await React.act(async () => ready.resolve());
  expect(isHydrated(container)).toBe(true);
});

test('hidden inputs React passes over in a boundary it hydrates do not count', async () => {
  // react-dom/server writes the hidden inputs for a submit input's server
  // function after it, as its siblings; here a button follows them.
  container.innerHTML =
    '<!--$--><input type="submit" value="Save"/><input type="hidden" name="$ACTION_REF_1"/><input type="hidden" name="$ACTION_1:0" value="{}"/><button>Next</button><!--/$-->';
  const ready = pending();
  const errors = [];
  await React.act(async () => {
    root = hydrateRoot(
      container,
      React.createElement(
        React.Suspense,
        {fallback: null},
        React.createElement(
          Gate,
          {ready: ready.promise},
          React.createElement('input', {type: 'submit', value: 'Save'}),
          React.createElement('button', null, 'Next'),
        ),
      ),
      {onRecoverableError: error => errors.push(error)},
    );
  });
  expect(isHydrated(container)).toBe(false);
  await React.act(async () => ready.resolve());
  expect(errors).toEqual([]);
  expect(container.querySelectorAll('input[type="hidden"]')).toHaveLength(2);
  expect(isHydrated(container)).toBe(true);
});

test("react-dom/server's hidden segments do not count, other markup does", async () => {
  container.innerHTML =
    '<main><h1>Team</h1><!--$--><p>Ada</p><!--/$--></main>';
  await React.act(async () => {
    root = hydrateRoot(
      container,
      React.createElement(Team, {name: Promise.resolve('Ada')}),
    );
  });
  expect(isHydrated(container)).toBe(true);

  const segment = document.createElement('div');
  segment.hidden = true;
  segment.id = 'S:1';
  segment.innerHTML = '<p>Grace</p><template id="P:2"></template>';
  container.append(segment);
  expect(isHydrated(container)).toBe(true);

  // In a table and in SVG, react-dom/server wraps a segment in a hidden table,
  // and in an `aria-hidden` svg, as it streams them for a boundary there.
  container.insertAdjacentHTML(
    'beforeend',
    '<table hidden><tbody id="S:3"><tr><td>Linus</td></tr></tbody></table>' +
      '<svg aria-hidden="true" style="display:none" id="S:4"><circle r="1"></circle></svg>',
  );
  expect(isHydrated(container)).toBe(true);

  // Segment ids are base 16, and a wrapped row ends up in a tbody the parser
  // adds.
  container.insertAdjacentHTML(
    'beforeend',
    '<div hidden id="S:a"><p>Margaret</p></div>' +
      '<table hidden><tr id="S:b"><td>Barbara</td></tr></table>',
  );
  expect(isHydrated(container)).toBe(true);

  // A completed boundary React has not hydrated still counts.
  container.insertAdjacentHTML('beforeend', '<!--$--><p>Linus</p><!--/$-->');
  expect(isHydrated(container)).toBe(false);
});
