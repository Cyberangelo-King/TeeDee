import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=process.argv[2]?path.resolve(process.argv[2]):fileURLToPath(new URL('../site/',import.meta.url));
const errors=[];let files=0,htmlCount=0;
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory()){if(entry.name!=='node_modules'&&entry.name!=='.netlify')walk(file);continue;}files++;const data=fs.readFileSync(file);if(!data.length)errors.push('Empty file: '+file);if(/\.(html|css|js|json|xml|txt)$/.test(file)&&data.includes(0))errors.push('Null bytes: '+file);if(!file.endsWith('.html'))continue;htmlCount++;const text=data.toString('utf8');for(const match of text.matchAll(/\b(?:href|src)="([^"]+)"/g)){const link=match[1];if(/^(?:https?:|mailto:|tel:|#|data:)/.test(link))continue;let resolved=path.resolve(link.startsWith('/')?root:path.dirname(file),link.split(/[?#]/)[0].replace(/^\/+/,''));if(fs.existsSync(resolved)&&fs.statSync(resolved).isDirectory())resolved=path.join(resolved,'index.html');if(!fs.existsSync(resolved))errors.push('Missing target '+link+' in '+file);}}}
walk(root);
for(const name of ['index.html','styles.css','app.js','scene.js','fonts.css','sitemap.xml','robots.txt','assets/arrival-wide.webp','assets/arrival-phone.webp','assets/property.webp','assets/logo.webp','assets/manrope-latin.woff2'])if(!fs.existsSync(path.join(root,name)))errors.push('Missing required file '+name);
if(fs.readFileSync(path.join(root,'styles.css'),'utf8').length<1000)errors.push('Stylesheet is unexpectedly short');
const hasFaq=fs.existsSync(path.join(root,'faq','index.html'));
const expected=hasFaq?19:18;
if(htmlCount!==expected)errors.push('Expected '+expected+' pages; found '+htmlCount);
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Homepage preflight passed: '+files+' files, '+htmlCount+' pages, no empty/corrupted text files or missing local targets.');
