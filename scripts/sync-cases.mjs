import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { copy } from '../dist/case-content.js';

// The internal register is authoritative. Never publish its paths, permissions,
// interview notes, or deployment credentials: export only this allowlist.
export function projectCases(register) {
  const records = register.records.filter(record => record.siteCase);
  const ids = new Set();
  return records.sort((a, b) => a.siteCase.order - b.siteCase.order).map(record => {
    if (ids.has(record.id)) throw new Error(`Duplicate case ID: ${record.id}`);
    ids.add(record.id);
    const item = record.siteCase;
    if (!['live', 'coming-soon'].includes(item.status)) throw new Error(`Invalid case status: ${record.id}`);
    if (item.status === 'live' && !item.url) throw new Error(`Live case has no URL: ${record.id}`);
    if (item.status === 'coming-soon' && item.url) throw new Error(`Unreleased case has a URL: ${record.id}`);
    const prompt = item.quotePromptId ? register.siteQuotePrompts?.[item.quotePromptId] : undefined;
    if (item.quotePromptId && !prompt) throw new Error(`Missing quote prompt: ${record.id}`);
    return {
      id: record.id,
      name: record.person.displayName,
      affiliation: item.affiliation,
      role: item.role,
      status: item.status,
      url: item.url,
      ...(item.teacherUrl ? { teacherUrl: item.teacherUrl } : {}),
      photo: item.photo,
      ...(item.quote ? { quote: {
        en: item.quote.en, zh: item.quote.zh || '',
        ...(prompt ? { prompt: { en: prompt.en, zh: prompt.zh || '' } } : {})
      } } : {}),
      question: item.questionSource === 'jason-title'
        ? { en: `${copy.en.titleOne} ${copy.en.titleTwo}`, zh: '' }
        : item.question
    };
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const registerArg = args.indexOf('--register');
  const registerURL = registerArg >= 0 ? args[registerArg + 1] : new URL('../../data/case-register.json', import.meta.url);
  const destination = new URL('../dist/cases.json', import.meta.url);
  const expected = JSON.stringify(projectCases(JSON.parse(await readFile(registerURL, 'utf8'))), null, 2) + '\n';
  if (check) {
    if (await readFile(destination, 'utf8') !== expected) throw new Error('cases.json is stale. Run node scripts/sync-cases.mjs.');
    console.log('Case catalog matches the internal register.');
  } else {
    await writeFile(destination, expected);
    console.log('Exported the approved case catalog to dist/cases.json.');
  }
}
