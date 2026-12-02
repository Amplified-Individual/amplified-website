import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, transition, portraitCanPlay, passageAt } from '../dist/case-state.js';
import { readings } from '../dist/case-content.js';

test('a visible portrait can autoplay without recording or freezing the note', () => {
  let state = transition(createState(), { type: 'select', id: 'demo' });
  assert.equal(portraitCanPlay(state, { visible: true }), true);
  state = transition(state, { type: 'portraitIntent', value: 'pause' });
  state = transition(state, { type: 'portraitIntent', value: 'play' });
  state = transition(state, { type: 'select', id: 'ai' });
  assert.equal(state.baseline, null);
  assert.deepEqual(state.selected, ['demo', 'ai']);
});

for (const [name, environment] of [
  ['off screen', { visible: false }],
  ['teacher view', { visible: true, teacher: true }],
  ['interview playing', { visible: true, interviewPlaying: true }],
  ['hidden document', { visible: true, documentVisible: false }],
  ['reduced motion', { visible: true, reducedMotion: true }]
]) test(`portrait autoplay stops for ${name}`, () => {
  assert.equal(portraitCanPlay(createState(), environment), false);
});

test('reduced motion allows an explicit play request, but never overrides an off-screen or interview pause', () => {
  const state = transition(createState(), { type: 'portraitIntent', value: 'play' });
  assert.equal(portraitCanPlay(state, { visible: true, reducedMotion: true }), true);
  assert.equal(portraitCanPlay(state, { visible: false, reducedMotion: true }), false);
  assert.equal(portraitCanPlay(state, { visible: true, interviewPlaying: true }), false);
});

test('an explicit portrait pause survives locale and answer changes', () => {
  let state = transition(createState(), { type: 'portraitIntent', value: 'pause' });
  state = transition(state, { type: 'language', lang: 'zh' });
  state = transition(state, { type: 'beforeReason', value: 'Keep the portrait paused.' });
  assert.equal(portraitCanPlay(state, { visible: true }), false);
});

test('enabling reduced motion cancels a prior manual play request but preserves a manual pause', () => {
  let state = transition(createState(), { type: 'portraitIntent', value: 'play' });
  state = transition(state, { type: 'motionPreference', reduced: true });
  assert.equal(portraitCanPlay(state, { visible: true, reducedMotion: true }), false);
  state = transition(state, { type: 'portraitIntent', value: 'pause' });
  state = transition(state, { type: 'motionPreference', reduced: false });
  assert.equal(portraitCanPlay(state, { visible: true }), false);
});

test('the user-understanding shortcut maps to 1:46, while a return to zero selects the first passage', () => {
  assert.equal(readings.at(-1).time, 106);
  assert.equal(passageAt(106), readings.length - 1);
  assert.equal(passageAt(0), 0);
  assert.equal(passageAt(94), 3);
});
