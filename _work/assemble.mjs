// Author-side assembler (NOT needed at runtime). Concatenates core + 10 fragments -> ../index.html
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const IDS = ['paper', 'spider', 'neural', 'factory', 'forge', 'loom', 'ion', 'park', 'hq', 'ops'];

const core = readFileSync(join(here, 'core.html'), 'utf8');
if (!core.includes('<!-- @@THEME_FRAGMENTS@@ -->')) throw new Error('core marker missing');
const marker = '<!-- @@THEME_FRAGMENTS@@ -->';

const frags = IDS.map((id) => {
  const t = readFileSync(join(here, 'themes', id + '.html'), 'utf8').trim();
  if (!t.includes('<template id="tpl-' + id + '">')) throw new Error('fragment missing template: ' + id);
  return t;
});

const out = core.replace(marker, frags.join('\n\n'));
writeFileSync(join(here, '..', 'index.html'), out, 'utf8');

const bytes = Buffer.byteLength(out, 'utf8');
const lines = out.split('\n').length;
console.log('[assemble] wrote ../index.html bytes=' + bytes + ' lines=' + lines + ' fragments=' + frags.length);
