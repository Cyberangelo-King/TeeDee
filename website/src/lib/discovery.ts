import { organization } from './organization';
export const origin = 'https://teedeeedge.com';
declare const __TEEDEE_LAUNCH_INDEXING__: boolean;
export const launchIndexing = __TEEDEE_LAUNCH_INDEXING__;
export const publicSections = ['', 'services', 'about', 'contact', 'industries', 'faq'];
export const isIndexCandidate = (slug: string) => publicSections.includes(slug) || (slug.startsWith('services/') && slug !== 'services/training');
export const pathFor = (slug: string) => slug ? '/' + slug + '/' : '/';
export const jsonLd = (graph: object[]) => JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c');
export function subpageDiscovery(slug: string, title: string, description: string, image?: string) {
  const url = origin + pathFor(slug);
  const service = slug.startsWith('services/');
  const crumbs = [
    {'@type':'ListItem',position:1,name:'Home',item:origin+'/'},
    ...(service ? [{'@type':'ListItem',position:2,name:'Services',item:origin+'/services/'}] : []),
    {'@type':'ListItem',position:service ? 3 : 2,name:title,item:url},
  ];
  const graph: object[] = [
    {'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:crumbs},
    {'@type':slug==='about'?'AboutPage':slug==='contact'?'ContactPage':'WebPage','@id':url+'#page',url,name:title,description,isPartOf:{'@id':origin+'/#website'},breadcrumb:{'@id':url+'#breadcrumbs'}, ...(service ? {mainEntity:{'@id':url+'#service'}} : {})},
  ];
  if (service) graph.push(
    {'@type':'Service','@id':url+'#service',name:title,url,description,provider:{'@id':organization['@id']}},
    {'@type':'Organization','@id':organization['@id'],name:organization.name,url:organization.url},
  );
  return {url, image:origin+(image ?? '/assets/arrival-wide.webp'), json:jsonLd(graph)};
}
