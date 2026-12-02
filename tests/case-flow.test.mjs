import test from 'node:test';
import assert from 'node:assert/strict';
import { copy } from '../dist/case-content.js';
import { createState, transition, hasBaseline, stanceChoices, canMakeCard, reflectionText } from '../dist/case-state.js';

const act = (state, type, fields = {}) => transition(state, { type, ...fields });
const answer = (state, field, value) => act(state, 'reflection', { field, value });

test('new sessions start in English with no saved answers', () => {
  const first = createState();
  assert.equal(first.lang, 'en');
  const answered = answer(first, 'explanation', 'A previous session must not leak into this one.');
  assert.equal(createState().reflection.explanation, '');
  assert.equal(answered.baseline, null);
});

test('the three-minute choice allows two items and lets learners change them before recording', () => {
  let state = act(createState(), 'select', { id: 'demo' });
  state = act(state, 'select', { id: 'ai' });
  const limited = act(state, 'select', { id: 'users' });
  assert.deepEqual(limited.selected, ['demo', 'ai']);
  state = act(limited, 'select', { id: 'demo' });
  state = act(state, 'select', { id: 'users' });
  assert.deepEqual(state.selected, ['ai', 'users']);
});

test('a recorded starting point survives later input, a second entry, and a language change', () => {
  let state = act(createState(), 'select', { id: 'demo' });
  state = act(state, 'beforeReason', { value: 'I want to show what works.' });
  state = act(state, 'enterInterview');
  state = act(state, 'select', { id: 'users' });
  state = act(state, 'beforeReason', { value: 'This must not rewrite my starting point.' });
  state = answer(state, 'stance', 'revise');
  state = answer(state, 'explanation', 'I would now also show the feedback behind a change.');
  state = act(act(state, 'enterInterview'), 'language', { lang: 'en' });
  assert.deepEqual(state.baseline, { selected: ['demo'], reason: 'I want to show what works.' });
  assert.equal(state.reflection.explanation, 'I would now also show the feedback behind a change.');
  assert.equal(state.reflection.stance, 'revise');
});

test('skipping the starting judgment produces no invented before-and-after comparison', () => {
  let state = act(createState(), 'enterInterview');
  assert.equal(hasBaseline(state), false);
  assert.deepEqual(stanceChoices(state), ['initial', 'unsure']);
  state = answer(state, 'stance', 'keep');
  assert.equal(state.reflection.stance, '');
  state = answer(state, 'stance', 'initial');
  state = answer(state, 'explanation', 'I would compare the prototype with what a user actually tried.');
  assert.equal(canMakeCard(state), true);
  assert.ok(reflectionText(state, copy.zh).includes(copy.zh.noBaseline));
});

test('keeping the original judgment or withholding judgment is a valid reasoned response', () => {
  let state = act(createState(), 'beforeReason', { value: 'An iteration record would show the choices I made.' });
  state = act(state, 'enterInterview');
  for (const stance of ['keep', 'unsure']) {
    const response = answer(answer(state, 'stance', stance), 'explanation', 'I need the reasons behind each change, not just the number of changes.');
    assert.equal(canMakeCard(response), true);
    assert.ok(reflectionText(response, copy.en).includes(copy.en.stances[stance]));
  }
});

test('the visible-card flow exports current edits rather than an obsolete generated snapshot', () => {
  let state = answer(createState(), 'stance', 'initial');
  state = answer(state, 'explanation', 'Old explanation');
  state = act(state, 'showCard');
  state = answer(state, 'explanation', 'Revised reason with a specific example <script>literal text</script>');
  state = answer(state, 'next', 'Ask two users which step they could not complete.');
  const exported = reflectionText(state, copy.zh);
  assert.equal(state.cardVisible, true);
  assert.ok(exported.includes('Revised reason with a specific example'));
  assert.ok(exported.includes('Ask two users'));
  assert.ok(!exported.includes('Old explanation'));
  state = answer(state, 'explanation', '   ');
  assert.equal(canMakeCard(state), false);
  assert.equal(reflectionText(state, copy.zh), null);
});

test('a reflection-first route keeps writing when a starting point is subsequently recorded', () => {
  let state = answer(createState(), 'stance', 'initial');
  state = answer(state, 'explanation', 'Keep this writing through navigation.');
  state = act(state, 'select', { id: 'questions' });
  state = act(state, 'enterInterview');
  assert.equal(state.reflection.explanation, 'Keep this writing through navigation.');
  assert.equal(state.reflection.stance, '');
  assert.equal(canMakeCard(state), false);
});
