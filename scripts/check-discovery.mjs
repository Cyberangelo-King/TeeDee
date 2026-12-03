import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = process.argv[2] ?? 'website/dist';
const prod = process.argv[3] === 'production';
const site = 'https://teedeeedge.com';
const serviceIds = fs.readdirSync(path.join(root,'services'),{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name);
assert.equal(serviceIds.length,10);
const eligible = ['', 'faq/', 'services/', 'about/', 'contact/', 'industries/', ...serviceIds.map(id=>'services/'+id+'/')];
const indexable = eligible.filter(route=>route!=='services/training/');
const xml = fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]).sort(),prod?indexable.map(p=>site+'/'+p).sort():[]);
const robots = fs.readFileSync(path.join(root,'robots.txt'),'utf8');
assert.equal(robots.includes('Sitemap:'),prod);
for (const route of [...eligible,'privacy/','projects/','404.html']) {
  const html = fs.readFileSync(path.join(root,route.endsWith('.html')?route:route+'index.html'),'utf8');
  const expected = prod && indexable.includes(route) ? 'index, follow' : 'noindex,nofollow';
  assert.deepEqual([...html.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(x=>x[1]),[expected],route);
  if (route === '404.html') continue;
  assert.ok(html.includes('rel="canonical" href="'+site+'/'+route+'"'),route);
  assert.ok(html.includes('name="description"') && html.includes('property="og:image"'),route);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  if (route === '') assert.ok(graph.some(x=>x['@type']==='WebSite'));
  else assert.ok(graph.some(x=>x['@type']==='BreadcrumbList'),route);
  if (route.startsWith('services/') && route!=='services/') {
    assert.equal(graph.find(x=>x['@type']==='Service').url,site+'/'+route);
    assert.ok(html.includes('id="service-faq"') && html.includes('What to check at handover'),route);
  }
}
console.log('Discovery contract passed (' + (prod?'production':'preview') + ').');
