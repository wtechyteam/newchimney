import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE_URL = 'https://customchimneycaps.net';
const SKIP = new Set(['index_old.html']);

const CANONICAL_RE = /<link\s+rel=["']canonical["'][^>]*>/i;

function canonicalUrl(filename) {
  if (filename === 'index.html') {
    return `${BASE_URL}/`;
  }
  const slug = filename.replace(/\.html$/i, '');
  return `${BASE_URL}/${slug}`;
}

function buildCanonicalTag(filename) {
  const href = canonicalUrl(filename);
  return `    <link rel="canonical" href="${href}" />`;
}

function insertCanonical(content, tag) {
  if (CANONICAL_RE.test(content)) {
    return content.replace(
      CANONICAL_RE,
      tag.trim()
    );
  }

  const afterTitle = content.match(/<title>[\s\S]*?<\/title>/i);
  if (afterTitle) {
    const insertAt = afterTitle.index + afterTitle[0].length;
    return `${content.slice(0, insertAt)}\n${tag}${content.slice(insertAt)}`;
  }

  const afterViewport = content.match(/<meta\s+name=["']viewport["'][^>]*>/i);
  if (afterViewport) {
    const insertAt = afterViewport.index + afterViewport[0].length;
    return `${content.slice(0, insertAt)}\n${tag}${content.slice(insertAt)}`;
  }

  return content.replace(/<head[^>]*>/i, (match) => `${match}\n${tag}`);
}

const updated = [];
const verified = [];

for (const file of fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort()) {
  if (SKIP.has(file)) continue;

  const filePath = path.join(ROOT, file);
  const original = fs.readFileSync(filePath, 'utf8');
  const expectedUrl = canonicalUrl(file);
  const tag = buildCanonicalTag(file);
  const next = insertCanonical(original, tag);

  if (next !== original) {
    fs.writeFileSync(filePath, next, 'utf8');
    updated.push({ file, url: expectedUrl });
  } else {
    verified.push({ file, url: expectedUrl });
  }
}

if (updated.length) {
  console.log(`Added or fixed canonical on ${updated.length} page(s):\n`);
  updated.forEach(({ file, url }) => console.log(`  ${file} → ${url}`));
  console.log('');
}

console.log(`Verified ${verified.length + updated.length} live page(s) (skipped: ${[...SKIP].join(', ')}):\n`);
[...updated, ...verified]
  .sort((a, b) => a.file.localeCompare(b.file))
  .forEach(({ file, url }) => console.log(`  ${file} → ${url}`));
