import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.resolve(root, '../site');
const dest = path.resolve(root, '.public');
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
for (const entry of ['assets','styles.css','fonts.css','app.js','scene.js','robots.txt','sitemap.xml']) cpSync(path.join(source,entry),path.join(dest,entry),{recursive:true});
