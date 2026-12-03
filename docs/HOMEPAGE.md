# Teedee Concept C homepage

The current deployed website is the dependency-free static site in `site/`. Netlify builds from that directory, validates it with `scripts/check-homepage.mjs`, and publishes the files directly. The earlier Next.js source remains in the repository for reference; it is not the deployed entry point. The earlier launch countdown is no longer used.

## Run and check

Run `python -m http.server 8770 --directory site` from the repository, then visit http://localhost:8770. Run `node scripts/check-homepage.mjs` to check the deployable files. No dependency installation, CMS, database, analytics, external JavaScript library or paid application runtime is required. Manrope is self-hosted under its included SIL Open Font License.

## Included

- Concept C entrance hero, original Teedee logo, responsive mobile menu and reduced-motion support.
- Home/Business choices and keyboard-accessible CCTV/Access/Power tabs linked to enquiry context.
- On-demand native WebGL courtyard: camera rotation/reset, optional automatic rotation and pause, gate animation, solar highlighting, Business geometry, offscreen suspension and image fallback.
- All ten service categories with working filters; six accessible native FAQ disclosures.
- Enquiry validation, review, copy/download and WhatsApp draft; direct call and email links.
- Canonical metadata, Organization and FAQ structured data, homepage-only sitemap, optimized WebP images, local font, response security headers and custom 404.
- Sixteen secondary routes explicitly show Pending and stay noindex. CMS remains deferred.
- Footer credit links to https://thewebmaven.netlify.app.

## Enquiry behaviour

The form prepares a message locally. It never claims the enquiry has been sent or received. Visitors review it, open the WhatsApp draft and press Send themselves. Copy/download alternatives retain the enquiry if WhatsApp is unavailable. Phone, WhatsApp and email come from the repository's existing `src/content/site.ts`. No real messages are sent by the QA process. JavaScript-disabled visitors can use call/email links; the enquiry submit button stays disabled to prevent accidental GET submission of personal details.

## Content boundaries

The entrance image and 3D property are illustrations, not photographs of completed Teedee work or installation plans. No client brands, testimonials, reviews, performance guarantees or awards have been invented. The collaborator marquee awaits a verified source list. The website's remaining pages and CMS are not represented as finished by this homepage delivery.

## Validation

47 browser checks pass in Chromium: six widths (320/375/390/768/1024/1440), critical image/font loading, deferred 3D, property/service state, keyboard tabs, filters, FAQ, invalid/valid enquiry, draft recipient, copy feedback, Escape/focus restoration, WebGL rendering and repeated disposal/reopening, mobile menu, reduced motion, no-JavaScript FAQ/system content, all 16 Pending routes, and no JavaScript exceptions. Desktop/mobile and WebGL screenshots were reviewed. Physical-device Safari testing and real customer message delivery have not been performed.

## Remaining project work

Finish secondary pages against the existing weekly milestones, verify collaborator/portfolio materials, confirm final business content with the owner, and revisit The Web Maven's custom domain near project completion. Internal full-site readiness remains 23 December 2026; CMS is a later upsell.

## Design-skill gate

GATE: ERROR (copy extraction and browser walk timed out). The Taste skill checker could not walk its 1440/390 views or run its separate check.mjs process; it did not produce a complete design-gate result. It was not rerun. The 47 independent Chromium browser checks and screenshot review described above completed successfully. The approved Concept C layout and supplied brand system take precedence over random palette/layout choices in the skill.

## Intelligence in Motion feature branch

The first isolated increment changes the explorer label to Surveillance (retaining CCTV service terminology), adds LTD to footer and structured data, and hardens existing native WebGL lifecycle controls. Run the homepage preflight and the new contract tests; the historical 47 browser checks are baseline evidence only. See [execution status](INTELLIGENCE-IN-MOTION.md). The Astro/Three.js migration remains gated, not implemented in this increment.
