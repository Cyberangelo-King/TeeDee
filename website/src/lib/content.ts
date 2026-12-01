import { getCollection } from 'astro:content';
export const listServices = async () => (await getCollection('services')).sort((a,b)=>a.data.order-b.data.order);
export const listFaqs = async () => (await getCollection('faqs')).sort((a,b)=>a.data.order-b.data.order);
