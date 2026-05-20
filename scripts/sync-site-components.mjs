import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const INCLUDES = path.join(ROOT, 'assets', 'includes');

const SKIP_FILES = new Set(['index_old.html']);

const SERVICE_PAGES = new Set([
  'chimney-cap-service.html',
  'chimney-repair.html',
  'chimney-shrouds.html',
  'chimney-shrouds-newnan-ga.html',
  'chimney-chase-newnan-ga.html',
  'chimney-inspections-newnan-ga.html',
  'masonry-repair-newnan-ga.html',
  'crown-repair-newnan-ga.html',
  'fascia-soffit-newnan-ga.html',
  'brick-mortar-newnan-ga.html',
  'animal-guards-newnan-ga.html',
  'slate-roofing-service.html',
]);

const LOCATION_PAGES = new Set([
  'newnan.html',
  'tyrone.html',
  'peachtree-city.html',
  'griffin.html',
  'fairburn.html',
  'atlanta.html',
]);

const NAV_RE = /<nav\s+class="navbar\s+navbar-expand-lg\s+navbar-custom[\s\S]*?<\/nav>/i;
const FOOTER_RE = /<footer\s+class="footer-section"[\s\S]*?<\/footer>/i;
const INLINE_NAVBAR_STYLE_RE = /<style>\s*@media only screen and \(max-width: 480px\)\s*\{[\s\S]*?navbar-custom[\s\S]*?<\/style>/gi;
const MAIN_CSS_RE = /\s*<link rel="stylesheet" href="assets\/css\/main\.css">\s*/gi;
const IE_SHIM_RE = /\s*<!-- HTML5 shim[\s\S]*?<!\[endif\]-->\s*/gi;
const CANONICAL_RE = /<link\s+rel=["']canonical["'][^>]*>/i;
const BASE_URL = 'https://customchimneycaps.net';

function loadTemplate(name) {
  return fs.readFileSync(path.join(INCLUDES, name), 'utf8');
}

function buildNavbar(filename) {
  let template = loadTemplate('navbar.html');

  const itemPlaceholders = [...SERVICE_PAGES, ...LOCATION_PAGES];
  for (const page of itemPlaceholders) {
    template = template.replaceAll(`{{ACTIVE_${page}}}`, '');
  }

  let home = '';
  let about = '';
  let services = '';
  let serviceAreas = '';
  let gallery = '';
  let contact = '';

  if (filename === 'index.html') home = ' active';
  else if (filename === 'about.html') about = ' active';
  else if (filename === 'gallery.html' || filename === 'new-gallery.html') gallery = ' active';
  else if (filename === 'contact.html') contact = ' active';
  else if (SERVICE_PAGES.has(filename)) services = ' active';
  else if (LOCATION_PAGES.has(filename)) serviceAreas = ' active';

  template = template
    .replaceAll('{{ACTIVE_HOME}}', home)
    .replaceAll('{{ACTIVE_ABOUT}}', about)
    .replaceAll('{{ACTIVE_SERVICES}}', services)
    .replaceAll('{{ACTIVE_SERVICE_AREAS}}', serviceAreas)
    .replaceAll('{{ACTIVE_GALLERY}}', gallery)
    .replaceAll('{{ACTIVE_CONTACT}}', contact);

  if (SERVICE_PAGES.has(filename)) {
    template = template.replace(
      `href="${filename}" class="dropdown-item"`,
      `href="${filename}" class="dropdown-item active"`
    );
  }

  if (LOCATION_PAGES.has(filename)) {
    template = template.replace(
      `href="${filename}" class="dropdown-item"`,
      `href="${filename}" class="dropdown-item active"`
    );
  }

  return template.trim();
}

function buildFooter() {
  return loadTemplate('footer.html').trim();
}

function buildScripts() {
  return loadTemplate('scripts.html').trim();
}

function canonicalUrl(filename) {
  if (filename === 'index.html') return `${BASE_URL}/`;
  return `${BASE_URL}/${filename.replace(/\.html$/i, '')}`;
}

function syncCanonical(content, filename) {
  const tag = `    <link rel="canonical" href="${canonicalUrl(filename)}" />`;
  if (CANONICAL_RE.test(content)) {
    return content.replace(CANONICAL_RE, tag.trim());
  }
  const afterTitle = content.match(/<title>[\s\S]*?<\/title>/i);
  if (afterTitle) {
    const insertAt = afterTitle.index + afterTitle[0].length;
    return `${content.slice(0, insertAt)}\n${tag}${content.slice(insertAt)}`;
  }
  return content;
}

function normalizeViewport(content) {
  return content.replace(
    /<meta\s+name="viewport"\s+content="[^"]*">/i,
    '<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">'
  );
}

function removeLegacyScriptBlocks(content) {
  return content
    .replace(
      /\s*<script src="https:\/\/code\.jquery\.com\/jquery-3\.5\.1\.min\.js"><\/script>\s*<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/bootstrap@4\.6\.2\/dist\/js\/bootstrap\.min\.js"><\/script>\s*/gi,
      '\n'
    )
    .replace(
      /(\s*<script src="https:\/\/code\.jquery\.com\/jquery-3\.6\.0\.min\.js"><\/script>[\s\S]*?<script src="assets\/js\/template\.js"><\/script>)(\s*<script src="https:\/\/code\.jquery\.com\/jquery-3\.6\.0\.min\.js"><\/script>[\s\S]*?<script src="assets\/js\/template\.js"><\/script>)+/gi,
      '$1'
    );
}

function syncScriptsBlock(content) {
  const canonical = buildScripts();
  content = removeLegacyScriptBlocks(content);

  const scriptBlockRe =
    /<script src="https:\/\/code\.jquery\.com\/jquery-3\.6\.0\.min\.js"><\/script>[\s\S]*?<script src="assets\/js\/template\.js"><\/script>/;
  if (scriptBlockRe.test(content)) {
    return content.replace(scriptBlockRe, canonical);
  }
  if (content.includes('</body>')) {
    return content.replace('</body>', `\n${canonical}\n</body>`);
  }
  return content;
}

function processFile(filePath) {
  const filename = path.basename(filePath);
  if (SKIP_FILES.has(filename)) return false;

  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;

  if (!NAV_RE.test(content)) return false;

  content = content.replace(NAV_RE, buildNavbar(filename));
  if (FOOTER_RE.test(content)) {
    content = content.replace(FOOTER_RE, buildFooter());
  }

  content = content
    .replace(INLINE_NAVBAR_STYLE_RE, '')
    .replace(MAIN_CSS_RE, '\n')
    .replace(IE_SHIM_RE, '\n');
  content = normalizeViewport(content);
  content = syncCanonical(content, filename);
  content = syncScriptsBlock(content);

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    return true;
  }
  return false;
}

const updated = [];
for (const file of fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort()) {
  const fullPath = path.join(ROOT, file);
  if (processFile(fullPath)) updated.push(file);
}

console.log(`Updated ${updated.length} files:`);
updated.forEach((name) => console.log(`  - ${name}`));
