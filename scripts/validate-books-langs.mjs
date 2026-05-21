import fs from 'fs/promises';
import path from 'path';

const ROOT = path.resolve();
const LANG_DIR = path.join(ROOT, 'languages');
const BOOKS_FILE = path.join(ROOT, 'books.json');

async function loadJson(file) {
  const txt = await fs.readFile(file, 'utf8');
  return JSON.parse(txt);
}

function collectBookKeys(bookData) {
  const keys = new Set();
  if (!bookData || !Array.isArray(bookData.books)) return keys;

  for (const book of bookData.books) {
    if (book.titleKey) keys.add(book.titleKey);
    if (book.authorKey) keys.add(book.authorKey);
    if (book.descriptionKey) keys.add(book.descriptionKey);
    if (Array.isArray(book.chapters)) {
      for (const chapter of book.chapters) {
        if (chapter.titleKey) keys.add(chapter.titleKey);
        if (Array.isArray(chapter.sections)) {
          for (const section of chapter.sections) {
            if (section.titleKey) keys.add(section.titleKey);
            if (section.contentKey) keys.add(section.contentKey);
          }
        }
      }
    }
  }

  return keys;
}

function formatMissing(filename, missing) {
  return `  - ${filename}: ${missing.length} missing key(s)\n${missing.map(k => `      ${k}`).join('\n')}`;
}

async function main() {
  const books = await loadJson(BOOKS_FILE);
  const bookKeys = collectBookKeys(books);
  const files = await fs.readdir(LANG_DIR);
  const jsonFiles = files.filter(f => f.endsWith('.json'));

  if (!jsonFiles.includes('en.json')) {
    console.error('ERROR: languages/en.json not found.');
    process.exit(1);
  }

  const en = await loadJson(path.join(LANG_DIR, 'en.json'));
  const enKeys = new Set(Object.keys(en));

  const bookKeysMissingInEn = [...bookKeys].filter(k => !enKeys.has(k));
  let hasError = false;

  if (bookKeysMissingInEn.length > 0) {
    console.error('ERROR: The following book keys are referenced in books.json but missing from languages/en.json:');
    bookKeysMissingInEn.forEach(k => console.error(`  - ${k}`));
    hasError = true;
  }

  for (const fn of jsonFiles) {
    const filePath = path.join(LANG_DIR, fn);
    const locale = await loadJson(filePath);
    const localeKeys = new Set(Object.keys(locale));
    const missing = [...bookKeys].filter(k => !localeKeys.has(k));

    if (missing.length > 0) {
      console.error(`\nMissing translation keys for ${fn}:`);
      missing.forEach(k => console.error(`  - ${k}`));
      hasError = true;
    }
  }

  if (hasError) {
    console.error('\nValidation failed. Add the missing book translation keys to the language files or update books.json.');
    process.exit(1);
  }

  console.log('OK: All books.json translation keys exist in languages/*.json.');
}

main().catch(err => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
