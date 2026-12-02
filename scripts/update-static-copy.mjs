import { readFile, writeFile } from 'node:fs/promises';
import { copy } from '../dist/case-content.js';

const file = new URL('../dist/jason.html', import.meta.url);
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
let html = await readFile(file, 'utf8');
html = html.replace(/<([a-z0-9]+)([^>]*\sdata-i18n="([^"]+)"[^>]*)>[\s\S]*?<\/\1>/g, (whole, tag, attributes, key) => {
  if (typeof copy.en[key] !== 'string') throw Error(`Missing English fallback: ${key}`);
  return `<${tag}${attributes}>${escape(copy.en[key])}</${tag}>`;
});
html = html.replace(/(<textarea\b[^>]*data-i18n-placeholder="([^"]+)"[^>]*)(>)/g, (whole, attributes, key, end) => {
  return attributes.replace(/\splaceholder="[^"]*"/, '') + ` placeholder="${escape(copy.en[key])}"` + end;
});
html = html.replace('<h2 id="reflect-title"></h2>', `<h2 id="reflect-title">${escape(copy.en.reflectInitialTitle)}</h2>`);
await writeFile(file, html);
