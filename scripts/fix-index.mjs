import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const indexPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

content = content.replace(/\s*<!-- Navbar -->\s*<!-- <nav[\s\S]*?<\/nav> -->\s*/i, '\n');
content = content.replace(
  /\s*<!-- <a href="newnan\.html"[\s\S]*?atlanta\.html" class="dropdown-item">Atlanta<\/a> -->\s*/g,
  '\n'
);

fs.writeFileSync(indexPath, content);
console.log('index.html cleaned');
