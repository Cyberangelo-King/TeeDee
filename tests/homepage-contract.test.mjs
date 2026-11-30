import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const html=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
const app=readFileSync(new URL('../site/app.js',import.meta.url),'utf8');
test('hero and explorer labels retain stable service keys',()=>{
 assert.match(html,/data-system="security"><i><\/i>Surveillance<\/a>/);
 assert.match(html,/data-tab="security">Surveillance<\/button>/);
 assert.match(html,/id="scene-context">Home \/ Surveillance/);
 assert.match(app,/security: 'Surveillance'/);
 assert.match(html,/href="services\/cctv-systems\/"[^>]*>/);
});
test('full registered name and developer attribution',()=>{
 assert.match(html,/TEEDEE<span>EDGE AUTOMATIONS LTD<\/span>/);
 const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 assert.equal(graph.find(x=>x['@type']==='Organization').name,'Teedee Edge Automations LTD');
 assert.match(html,/The Web Maven/);
});
test('existing modules parse in Node',()=>{
 for(const path of ['site/app.js','site/scene.js']) execFileSync(process.execPath,['--check',path]);
});
test('deferred 3D and lifecycle source guardrails',()=>{
 assert.match(app,/await import\('\.\/scene\.js'\)/);
 assert.match(app,/state\.inView && !document\.hidden/);
 assert.match(app,/generation !== state\.generation/);
 assert.match(app,/if \(reduced\.matches \|\| !state\.scene\) return/);
 assert.match(app,/onManual: stopAuto/);
});
test('static deployment preflight',()=>{
 execFileSync(process.execPath,['scripts/check-homepage.mjs'],{stdio:'inherit'});
});
