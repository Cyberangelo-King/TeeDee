# ADR-001 — Static-first public website architecture

Status: Proposed / candidate under test, 1 December 2026. No production authorization.

## Context
Concept C is served directly from site/, with native WebGL and a vanilla module. Historical Next.js sources are inactive. Public website is content-led (18 pages, 16 Pending). CI 46525551450 proved 5 contract tests and 27 browser scenario groups, six widths. Lab LCP 40–60ms/CLS 0 on loopback, not field CWV. Preserve appearance, route semantics, noindex, accessible tabs, enquiry draft, deferred rendering and fallback.

## Options
- Vanilla: lowest overhead but duplicated page markup and untyped content.
- Vite + TS: good bundling and typed logic, but still needs templates/content generation.
- Next.js static/hybrid: future full-stack option, React overhead unnecessary here.
- React SPA: more client JS and routing/prerender work for mostly static content.
- Astro + TS static: build-time routes, shared layouts, validated content and selective browser interactivity; no server adapter/database. Costs: dependencies and migration risk.

## Candidate
Use website/ to avoid historical src/ collisions. Preserve native WebGL/app.js/CSS and images for parity first. Generate services, FAQs, Pending routes from validated collections; shared layout/components; stage existing static assets and modules without duplicating HTML. Keep URLs, 404, sitemap and robots. Separate compatibility output exercises Three.js/GSAP/ScrollTrigger/Lenis without shipping QA page. Future approved CMS may supply validated content at build time, not arbitrary HTML.

## Gate and rollback
Accept only after locked install, typecheck, 18-route preflight, browser regressions, semantic/visual comparisons and dependency compatibility. Keep production config until proof; feature-only Netlify config can publish website/dist after gate passes. Main SHA cec38e6 and production deploy 6b0d2a09e14c75ee94670d2f preserved. No merge/release without owner approval. Retire duplicate HTML and relocate assets only after cutover validation.

References: https://v5.docs.astro.build/en/reference/configuration-reference/ ; https://v5.docs.astro.build/en/reference/content-loader-reference/ ; https://v5.docs.astro.build/en/guides/typescript/ . Registry-resolved versions and CI evidence required.
