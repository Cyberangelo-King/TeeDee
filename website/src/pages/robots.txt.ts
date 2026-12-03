import { launchIndexing, origin } from '../lib/discovery';
export function GET() {
  // Keep routes fetchable so crawlers can read the preview's noindex directives.
  return new Response('User-agent: *\nAllow: /\n' + (launchIndexing ? 'Sitemap: '+origin+'/sitemap.xml\n' : ''),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
