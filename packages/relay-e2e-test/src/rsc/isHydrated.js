/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

/**
 * Whether React has hydrated every element of `root` that it can hydrate yet.
 *
 * The pinned react-dom exposes no usable callback for when a Suspense
 * boundary's content has hydrated. So this reads markup and properties that
 * react-dom and react-dom/server own, which a React upgrade can change:
 * - react-dom keeps each DOM node's fiber in a `__reactFiber$<random>`
 *   property (`internalInstanceKey`), set on a server-rendered element when
 *   React hydrates it (`prepareToHydrateHostInstance`) or creates it. It is
 *   set while React renders the hydration, before the commit.
 * - React keeps the markup of an element rendered with a non-null
 *   `dangerouslySetInnerHTML.__html`, or of a `<noscript>`, as it is and
 *   creates no fibers below it (`shouldSetTextContent`), so its descendants
 *   do not count. With `{__html: null}`, React renders its children.
 *   react-dom keeps an element's props in a `__reactProps$<random>` property
 *   (`internalPropsKey`), set when it hydrates the element.
 * - react-dom/server brackets each Suspense boundary in comments: `$` (done),
 *   `$?` (still pending on the server) or `$!` (left to the client), closed
 *   by `/$`. React hydrates the elements of a pending or client-rendered
 *   boundary later, so they do not count.
 * - react-dom/server's streaming runtime leaves `<template>` placeholders and
 *   keeps segments that are not revealed yet in hidden `S:<n>` elements:
 *   `<div hidden>`, an `aria-hidden` `<svg>` or `<math>` in SVG or MathML, and
 *   in a table a `<table hidden>` that is the segment or wraps it
 *   (`startSegment*` in react-dom/server), with the id a base-16 number. A
 *   wrapped row ends up in a `<tbody>` the parser adds. React never hydrates
 *   either.
 * - React claims an element's server-rendered children in order while it
 *   hydrates the element, passing over those it does not render
 *   (`canHydrateInstance`): directly in the root, any element that does not
 *   match, such as the hoisted resources, preloads and form replay script
 *   react-dom/server writes there; at any depth, a hidden `<input>`, such as
 *   one react-dom/server adds to a form whose action is a server function.
 *   It sets the element's own fiber after its children (`completeWork`). So
 *   an element without a fiber was passed over for good, and it and its
 *   subtree do not count, when React has claimed a later sibling in the same
 *   parent or boundary (react-dom/server writes the hidden inputs for a
 *   submit `<input>`'s server function after it, as its siblings), or when
 *   the element is outside any boundary among its siblings and its parent
 *   has a fiber. Directly in the root, the root stands for the parent: react-dom
 *   keeps the root's fiber in a `__reactContainer$<random>` property
 *   (`internalContainerInstanceKey`), and the root's committed state has
 *   `isDehydrated: false` once its hydration has committed, which react-dom
 *   itself reads the same way. The root counts as hydrated only once some
 *   node in it has a fiber: React also sets one on a boundary's comment when
 *   it first reaches the boundary, and on each text node it hydrates.
 * - Only elements count: React hydrates a text node with its parent, and
 *   react-dom/server renders no portal.
 *
 * If react-dom renames the fiber property, no eligible element counts as
 * hydrated, so a wait with such an element times out. A root with no eligible
 * element (everything in it skipped) reads as hydrated.
 */
function isUnrevealedSegment(element) {
  let segment = element;
  if (element.nodeName === 'TABLE' && element.hidden && element.id === '') {
    segment = element.firstElementChild;
    if (segment?.nodeName === 'TBODY' && segment.id === '') {
      segment = segment.firstElementChild;
    }
  }
  return (
    segment != null &&
    /^S:[0-9a-f]+$/.test(segment.id) &&
    (element.hidden === true || element.getAttribute('aria-hidden') === 'true')
  );
}

function hasFiber(node) {
  return Object.keys(node).some(key => key.startsWith('__reactFiber$'));
}

function hasHydratedRoot(root) {
  const key = Object.keys(root).find(name =>
    name.startsWith('__reactContainer$'),
  );
  return (
    key != null &&
    root[key]?.stateNode?.current?.memoizedState?.isDehydrated === false
  );
}

// Whether a boundary that opens among `node`'s earlier siblings is still open
// at `node`.
function isInSiblingBoundary(node) {
  let closed = 0;
  for (
    let sibling = node.previousSibling;
    sibling != null;
    sibling = sibling.previousSibling
  ) {
    if (sibling.nodeType !== Node.COMMENT_NODE) {
      continue;
    }
    if (sibling.data === '/$') {
      closed++;
    } else if (['$', '$?', '$!'].includes(sibling.data)) {
      if (closed === 0) {
        return true;
      }
      closed--;
    }
  }
  return false;
}

// Whether React has claimed one of `node`'s later siblings before the end of
// the boundary `node` is in, if any. React reaches a later sibling, or a
// boundary among them, only after passing `node`.
function hasClaimedLaterSibling(node) {
  let depth = 0;
  for (
    let sibling = node.nextSibling;
    sibling != null;
    sibling = sibling.nextSibling
  ) {
    if (sibling.nodeType === Node.COMMENT_NODE) {
      if (['$', '$?', '$!'].includes(sibling.data)) {
        depth++;
      } else if (sibling.data === '/$') {
        if (depth === 0) {
          return false;
        }
        depth--;
      }
    } else if (hasFiber(sibling)) {
      return true;
    }
  }
  return false;
}

function wasPassedOver(element, root, rootHydrated) {
  if (hasFiber(element)) {
    return false;
  }
  if (hasClaimedLaterSibling(element)) {
    return true;
  }
  if (isInSiblingBoundary(element)) {
    return false;
  }
  const parent = element.parentNode;
  return parent === root ? rootHydrated : parent != null && hasFiber(parent);
}

function keepsItsMarkup(element) {
  if (element.nodeName === 'NOSCRIPT') {
    return true;
  }
  const propsKey = Object.keys(element).find(key =>
    key.startsWith('__reactProps$'),
  );
  return (
    propsKey != null && element[propsKey]?.dangerouslySetInnerHTML?.__html != null
  );
}

function hasAnyFiber(root) {
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_ALL);
  for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
    if (hasFiber(node)) {
      return true;
    }
  }
  return false;
}

function isHydrated(root) {
  const rootHydrated = hasHydratedRoot(root) && hasAnyFiber(root);
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_ALL, {
    acceptNode: node =>
      node.nodeName === 'TEMPLATE' ||
      (node.nodeType === Node.ELEMENT_NODE &&
        (isUnrevealedSegment(node) ||
          wasPassedOver(node, root, rootHydrated))) ||
      (node.parentElement != null && keepsItsMarkup(node.parentElement))
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  const boundaries = [];
  for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
    if (node.nodeType === Node.COMMENT_NODE) {
      if (node.data === '/$') {
        boundaries.pop();
      } else if (['$', '$?', '$!'].includes(node.data)) {
        boundaries.push(node.data);
      }
    } else if (
      node.nodeType === Node.ELEMENT_NODE &&
      boundaries.every(boundary => boundary === '$') &&
      !hasFiber(node)
    ) {
      return false;
    }
  }
  return true;
}

module.exports = {isHydrated};
