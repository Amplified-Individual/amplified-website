import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { projectCases } from '../scripts/sync-cases.mjs';
import { copy } from '../dist/case-content.js';

const cases = JSON.parse(await readFile(new URL('../dist/cases.json', import.meta.url), 'utf8'));
test('the published catalog uses the register IDs, one live route, and unfilled future questions', async () => {
  assert.deepEqual(cases.map(item => item.id), ['michael-spence', 'jason-woodard', 'alan-maccharles', 'lola-woetzel', 'james-miller', 'yisu-zhou']);
  assert.equal(new Set(cases.map(item => item.id)).size, cases.length);
  const jason = cases.find(item => item.id === 'jason-woodard');
  assert.equal(jason.status, 'live'); assert.equal(jason.url, 'jason.html'); assert.equal(jason.teacherUrl, 'jason.html#teacher');
  assert.equal(jason.question.en, `${copy.en.titleOne} ${copy.en.titleTwo}`);
  for (const item of cases.filter(item => item.id !== 'jason-woodard')) {
    assert.equal(item.status, 'coming-soon'); assert.equal(item.url, null);
    assert.deepEqual(item.question, { en: '', zh: '' });
  }
  assert.equal(cases.find(item => item.id === 'michael-spence').quote.en, 'travelling all over the world');
  assert.equal(cases.find(item => item.id === 'james-miller').quote.en, 'get some chips');
  assert.equal(cases.find(item => item.id === 'yisu-zhou').role, 'Interim Dean of ASLI');
  assert.equal(cases.find(item => item.id === 'lola-woetzel').affiliation, 'McKinsey & Company');
  assert.equal(cases.find(item => item.id === 'michael-spence').quote.prompt.en, 'However good AI becomes, we should still…');
  assert.deepEqual(cases.find(item => item.id === 'michael-spence').quote.prompt, cases.find(item => item.id === 'james-miller').quote.prompt);
  assert.equal(jason.quote.prompt, undefined);
  const captions = await readFile(new URL('../dist/assets/captions-en-auto.vtt', import.meta.url), 'utf8');
  assert.ok(captions.includes(jason.quote.en));
});

test('the catalog projection excludes private interview records and preserves supplied display text', () => {
  const register = { records: [{ id: 'person', person: { displayName: '<literal name>' },
    asset: { originalLocalPath: '/private/source.mp4' }, permissions: { private: true }, notes: 'Internal notes',
    siteCase: { order: 0, affiliation: 'Original affiliation', role: 'Original role', photo: 'portrait.jpg', status: 'coming-soon', url: null, question: { en: '', zh: '' } }
  }] };
  const [item] = projectCases(register);
  assert.equal(item.name, '<literal name>');
  assert.equal(item.affiliation, 'Original affiliation');
  assert.equal('asset' in item, false); assert.equal('permissions' in item, false); assert.equal('notes' in item, false);
});

test('the catalog rejects ambiguous IDs and contradictory availability', () => {
  const record = { id: 'duplicate', person: { displayName: 'Name' }, siteCase: { order: 0, status: 'coming-soon', url: null } };
  assert.throws(() => projectCases({ records: [record, record] }), /Duplicate/);
  assert.throws(() => projectCases({ records: [{ ...record, siteCase: { status: 'live', url: null } }] }), /no URL/);
  assert.throws(() => projectCases({ records: [{ ...record, siteCase: { status: 'coming-soon', url: 'case.html' } }] }), /Unreleased/);
});
