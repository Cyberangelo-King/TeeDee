import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';
const pending = z.literal('pending');
const services = defineCollection({loader:file('src/content/services.json'),schema:z.object({category:z.enum(['security','power','access','connected']),order:z.number().int().positive(),title:z.string().min(1),summary:z.string().min(1),enquiryTitle:z.string().min(1),pageTitle:z.string().min(1),seoTitle:z.string().min(1),status:pending})});
const faqs = defineCollection({loader:file('src/content/faqs.json'),schema:z.object({order:z.number().int().positive(),question:z.string().min(1),answer:z.string().min(1)})});
const pages = defineCollection({loader:file('src/content/pages.json'),schema:z.object({title:z.string().min(1),seoTitle:z.string().min(1),status:pending})});
export const collections={services,faqs,pages};
