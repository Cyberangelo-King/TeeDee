import { getCollection } from 'astro:content';
import { launchIndexing, origin, pathFor, publicSections, isIndexCandidate } from '../lib/discovery';
export async function GET() {
  const services = await getCollection('services');
  const slugs = launchIndexing ? [...publicSections, ...services.map(item=>'services/'+item.id).filter(isIndexCandidate)] : [];
  const body = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + slugs.map(slug=>'<url><loc>'+origin+pathFor(slug)+'</loc></url>').join('') + '</urlset>\n';
  return new Response(body,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
}
