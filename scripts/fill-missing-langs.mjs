import fs from 'fs/promises';
import path from 'path';

const LANG_DIR = path.resolve('languages');

async function loadJson(file) {
  const txt = await fs.readFile(file, 'utf8');
  return JSON.parse(txt);
}

async function writeJson(file, obj) {
  const txt = JSON.stringify(obj, null, 2) + '\n';
  await fs.writeFile(file, txt, 'utf8');
}

async function main() {
  const files = await fs.readdir(LANG_DIR);
  const jsonFiles = files.filter(f => f.endsWith('.json'));
  const enPath = path.join(LANG_DIR, 'en.json');
  if (!jsonFiles.includes('en.json')) {
    console.error('en.json not found in languages/');
    process.exit(1);
  }
  const en = await loadJson(enPath);
  const enKeys = Object.keys(en);
  for (const fn of jsonFiles) {
    if (fn === 'en.json') continue;
    const p = path.join(LANG_DIR, fn);
    try {
      const obj = await loadJson(p);
      let added = 0;
      for (const k of enKeys) {
        if (!Object.prototype.hasOwnProperty.call(obj, k)) {
          obj[k] = en[k];
          added += 1;
        }
      }
      if (added > 0) {
        // keep order like en.json
        const out = {};
        for (const k of enKeys) out[k] = obj[k];
        await writeJson(p, out);
        console.log(`Updated ${fn}: added ${added} keys`);
      } else {
        console.log(`${fn}: no missing keys`);
      }
    } catch (e) {
      console.error(`Failed to process ${fn}:`, e.message);
    }
  }
}

main().catch(err => { console.error(err); process.exit(1); });
