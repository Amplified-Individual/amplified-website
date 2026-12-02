import test from 'node:test';
import assert from 'node:assert/strict';
import { mountLens } from '../dist/home-motion.js';

function eventTarget(fields = {}) {
  const handlers = new Map();
  return Object.assign(fields, {
    addEventListener(name, fn) { if (!handlers.has(name)) handlers.set(name, []); handlers.get(name).push(fn); },
    fire(name, event = {}) { for (const fn of handlers.get(name) || []) fn(event); }
  });
}
function harness(reduced = false) {
  let now = 0, nextID = 0, observer;
  const queue = new Map();
  const motion = eventTarget({ matches: reduced });
  const doc = eventTarget({ visibilityState: 'visible' });
  const photo = eventTarget({ getBoundingClientRect: () => ({ left: 0, top: 0, width: 1015, height: 640 }) });
  const lens = { offsetWidth: 220, style: {} };
  const host = eventTarget({ document: doc, matchMedia: () => motion,
    requestAnimationFrame(fn) { queue.set(++nextID, fn); return nextID; },
    cancelAnimationFrame(id) { queue.delete(id); },
    IntersectionObserver: class { constructor(fn) { observer = fn; } observe() {} }
  });
  mountLens(photo, lens, host);
  return { photo, lens, motion, doc, host, queue,
    visible(value) { observer([{ isIntersecting: value }]); },
    advance(milliseconds) { for (let elapsed = 0; elapsed < milliseconds; elapsed += 16) { now += 16; const current = [...queue.values()]; queue.clear(); current.forEach(fn => fn(now)); } }
  };
}

test('the lens drifts while visible and releases every animation frame off screen, even with a mouse target', () => {
  const h = harness();
  assert.equal(h.queue.size, 0);
  const initial = h.lens.style.transform;
  h.visible(true); h.advance(6500);
  assert.notEqual(h.lens.style.transform, initial);
  h.photo.fire('pointermove', { pointerType: 'mouse', clientX: 50, clientY: 50 });
  h.advance(160);
  h.visible(false);
  const stopped = h.lens.style.transform;
  assert.equal(h.queue.size, 0);
  h.advance(5000);
  assert.equal(h.lens.style.transform, stopped);
  h.visible(true); h.advance(160);
  assert.equal(h.queue.size, 1);
});

test('reduced motion is still on first load and after a live preference change', () => {
  const h = harness(true);
  h.visible(true);
  const initial = h.lens.style.transform;
  h.photo.fire('pointermove', { pointerType: 'mouse', clientX: 100, clientY: 100 });
  h.advance(6500);
  assert.equal(h.lens.style.transform, initial);
  assert.equal(h.queue.size, 0);
  h.motion.matches = false; h.motion.fire('change'); h.advance(6500);
  assert.notEqual(h.lens.style.transform, initial);
  h.motion.matches = true; h.motion.fire('change');
  const stopped = h.lens.style.transform;
  h.advance(6500);
  assert.equal(h.lens.style.transform, stopped);
  assert.equal(h.queue.size, 0);
});

test('mouse following works while hidden pages and page-cache transitions suspend the animation', () => {
  const h = harness(); h.visible(true); h.advance(16);
  const before = h.lens.style.transform;
  h.photo.fire('pointermove', { pointerType: 'mouse', clientX: 100, clientY: 100 }); h.advance(500);
  assert.notEqual(h.lens.style.transform, before);
  h.doc.visibilityState = 'hidden'; h.doc.fire('visibilitychange');
  assert.equal(h.queue.size, 0);
  h.doc.visibilityState = 'visible'; h.doc.fire('visibilitychange');
  assert.equal(h.queue.size, 1);
  h.host.fire('pagehide'); assert.equal(h.queue.size, 0);
  h.host.fire('pageshow'); assert.equal(h.queue.size, 1);
});
