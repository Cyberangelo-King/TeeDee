# TeeDee search and service education

**Status: draft preview.** No production switch, search-account changes, directory listings, tracking or search submissions were made.

## What the candidate does

- The homepage leads to a general FAQ with eight practical answers and direct links to ten service FAQs. Each service has three distinct answers, an illustrative scenario, an explanation of the decision and a handover check. All answers are rendered in HTML and expand without JavaScript.
- The site offers intent-specific titles, descriptions, canonical URLs, sharing metadata and internal links. The home graph identifies the website and company. Service graphs identify the service and provider, and breadcrumbs reflect the visible route.
- The package favours plain-language answers and first-hand evidence over repetition. Ordinary commercial FAQ markup is not a Google rich-result strategy. Google does not require special AI markup or an AI text file. See [Google's AI features guidance](https://developers.google.com/search/docs/appearance/ai-features) and [OpenAI's search guidance](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt).
- No guessed locations, response times, warranties, accreditations, ratings, client lists, or pricing ranges. The examples are scenarios, not client case studies. Technical statements and handover examples should be reviewed by the installer before publication.

## What Faith needs to get

1. **Business identity and ownership:** approved trading name, business phone and monitored WhatsApp or email, operating hours, location or genuine service areas, and the company owner responsible for accounts. Confirm whether clients are served at a staffed business location before listing an address. Don't send passwords.
2. **Market direction:** choose the first two audiences and two or three service-area priorities the company can actually cover. Share the five questions customers ask repeatedly, in their own words. Use verified areas to enrich relevant service pages, not to build interchangeable city pages.
3. **Proof:** two or three cleared installation stories. For each, send property type and broad location, the problem, what Teedee changed, one verifiable result or customer takeaway, and permission to show the photos and any testimonial. Mask identifiers and sensitive site details. Keep training photos separate from installation proof.
4. **Handover and aftercare:** confirm what customers are shown, what access/control they retain, who takes support enquiries and any written warranty terms. Approve About copy and task an installer to check each service guide for accuracy.
5. **Owner access for launch:** confirm company-owned Google Search Console, Google Business Profile if eligible, and Bing Webmaster Tools. Use delegated access where possible; sign in or verify domain and profile ownership personally when the platform requires it.

## Release and measurement

Preview sends a noindex directive on every HTML page and advertises no sitemap. Do not request indexing for a preview URL. The separate production path requires both Netlify production context and explicit `TEEDEE_PUBLIC_INDEX=1`. At authorised cutover, first change the production build target from the legacy site to the tested Astro output, confirm the indexing allowlist, and inspect the live robots header, meta directive, canonical, redirects, status codes and sitemap. The concept-only Projects page, draft Training offer, privacy and 404 are excluded by default. Enable indexing of Training only after its offer details are approved. Check that the CDN can serve approved pages to ordinary search crawlers, including OAI-SearchBot if the company wants search inclusion. Crawl eligibility isn't a ranking or citation guarantee.

Then submit the production sitemap in Search Console and Bing Webmaster Tools; inspect key service URLs. Record indexing and search queries, clicks/impressions, and qualified conversations; keep contact data out of analytics. Review recurring queries and lead quality after 30 days. For answer visibility, sample a fixed set of real customer questions and record which pages are cited, without treating one AI answer as a ranking metric.
