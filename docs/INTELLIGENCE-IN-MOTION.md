# Intelligence in Motion — execution status

Date: 30 November 2026. Status: PARTIAL, not release ready.

## Baseline / tool preflight
- GitHub repository Cyberangelo-King/TeeDee, main SHA cec38e6456d036171ed1f07ff23e3a9459b37256, authenticated push access confirmed.
- Netlify site teedeeedge, ID c3a8b52e-310f-4f85-b671-055d050f1151. Production deploy 6b0d2a09e14c75ee94670d2f, context production, ready, matching main SHA. No changes to site settings or DNS.
- Netlify config publishes site/ directly, with a static preflight, headers and 404. Legacy Next.js under src/ is not production. Inventory: 18 HTML pages (homepage, 404, 16 Pending). Pending routes and assets remain untouched.
- Node 22.16.0, npm 10.9.2, Git, Chromium and Python Playwright present in local isolated runtime, but direct GitHub clone failed (DNS). No relevant package cache found. GitHub and Netlify connectors available; no dedicated browser/Context7 MCP verified. HyperFrames GSAP guidance reviewed; no video rendering required for the interactive website. No new services provisioned.
- Historical homepage documentation reports 47 Chromium checks and a design-gate timeout; not rerun in this increment.

## Architecture decision (provisional)
Astro + TypeScript static-first is preferred for typed content, shared layouts and selective interaction. Keep current static delivery until a reproducible migration proof of concept preserves Concept C, URLs, metadata, noindex, enquiry and accessibility. Vite/TS is the lower-migration-cost alternative, but manual page composition remains; Next.js is useful for future server functionality but is unnecessary for the present static scope; React SPA adds client rendering overhead for content pages. Current native WebGL has low payload but growing maintenance costs. Do not introduce backend/CMS or change Netlify production configuration. Gate G2 remains blocked by missing runnable checkout and dependency installation; final ADR and migration must be supported by real measurements.

## Task register
| ID | Work | State |
|---|---|---|
| G0 | Verify repo, deploy, branch, tools | Partial: connectors verified; local clone unavailable |
| G1 | Baseline screenshots, browser metrics and route parity | Partial: source inventory; runtime measurements blocked |
| P0-01 | Surveillance wording and full legal name | Source implemented; contract checks added |
| P0-02 | Existing lifecycle defects | Source implemented; browser regression pending |
| P0-03 | CI validates actual deployed static output | Source implemented; CI result pending |
| G2 | Astro migration PoC, lockfile, parity | Blocked; no claims of migration |
| P0-04 | Three.js, cameras, perimeter fence, gate, hinged door, power | Not implemented |
| P0-05 | GSAP/ScrollTrigger/Lenis, reduced motion and scroll story | Not implemented |
| G3/G4 | Visual, performance, accessibility, browser QA | Not passed |
| G5 | Draft PR, non-production preview, rollback evidence | Partial; preview must be verified separately |

## Defect notes
- Store intersection state independently of tab visibility; combine both before requesting frames.
- Cancel stale deferred imports using a generation token; restore controls on pagehide.
- Stop automatic orbit on manual control or pointer drag; prevent auto orbit when reduced motion is active.
- Keep the longer Surveillance labels responsive without globally renaming CCTV.

## Validation and next work
Run `node scripts/check-homepage.mjs`, `node --test tests/homepage-contract.test.mjs` and JS syntax checks. These do not replace browser QA. In a network-enabled checkout, capture baseline views at 320/375/390/768/1024/1440, run browser tests and profile. Then prototype Astro in a separate namespace, verify clean install/typecheck/build and parity, document final ADR, and proceed to Three.js/motion on this branch only. Do not mark unexecuted tests passed. Revert the feature commit or keep main unchanged if a review build fails. No production merge or release without explicit approval.

## Increment 1 verification (CI run 46524912178)
- Static preflight passed: 31 files, 18 pages; no empty/corrupt text files or missing local targets.
- Node contract suite: 5 passed, 0 failed; both JS modules parse.
- Netlify deploy preview 6b0df513321ddb5d7bda2fd4 reached ready for commit 4f7effa00ce613533d6c5ede819b76af9c5979c1, context deploy-preview: https://deploy-preview-9--teedeeedge.netlify.app. Production remains the baseline deploy.
- Added a separate Chromium CI job to capture baseline/current screenshots at all six widths and exercise real interaction, fallback and rendering lifecycle. Its result is pending at this commit; lab timings will not be represented as field metrics.

- Browser run 46525424203 failed during Chromium installation (Ubuntu 26.04 unsupported by pinned Playwright 1.57.0). Browser job pinned to Ubuntu 24.04; rerun required, no test assertions executed in failed run.

## Phase 1 — 1 December 2026
CI 46525551450 confirmed 27 browser scenario groups and 5 contract tests pass; evidence artifact 15430260898. Astro candidate implemented under website/ with shared layouts/components, collections, 18 generated routes expected, asset staging, parity and compatibility tests, proposed ADR-001. Remote CI resolves dependencies because local registry DNS fails. Acceptance pending build/typecheck/parity, committed lockfile and preview. Advanced motion and 3D not implemented.

- Candidate dependency resolution succeeded on CI 46582947600: Astro 5.18.2, GSAP 3.15.1, Lenis 1.3.29, Three.js 0.180.0, TypeScript 5.9.3. Exact transitive lockfile captured. First typecheck failed on process in the QA route; probe moved to build-only route generation, clean install rerun required.

## 3 December 2026 — CI-qualified architecture / hosted preview gate
- Verified run 46583094772 at c72552b: all three jobs passed, including Astro locked install, typecheck, static build, route inventory, browser contracts, visual/semantic parity, motion compatibility probe and evidence upload. G1 and G2 automated candidate checks passed; G2 hosted preview verification remains open.
- Netlify deploy 6b0e5ac3b4c1a9a10c8eb0dc returned state error: canceled during checking build content for changes. GitHub's successful Netlify status was not proof of deployment. Production still points to 6b0d2a09e14c75ee94670d2f.
- Changed only the PR preview context to build the locked Astro candidate, validate dist and bypass the no-content-change skip. Default production remains site/. New deployment result pending. No DNS, access control, production deploy or main branch change.
- P0-04/P0-05 and final QA remain open. Do not merge.

## 3 December 2026 — hosted smoke check and touch regression
- Netlify preview for `33440fc` served the homepage, Services, About, Contact, Privacy and CCTV routes. The homepage response includes `X-Robots-Tag: noindex`, frame protection and MIME-sniffing protection. These checks confirm reachability, not that all service-page content is ready.
- Hosted Chromium: Business → Power → assessment prefilled the property and service; empty fields produced validation; valid synthetic data opened a review dialog and a WhatsApp draft link. No message was sent. The cloud browser logged `WebGL unavailable`; the static poster and system controls remained usable.
- Built all 18 Astro pages locally from the locked candidate. Chromium touch emulation at 390 px (reduced motion) and 412 px (standard motion) rendered the canvas with software WebGL, exercised manual rotation and static fallback, and completed the assessment review without sending. Added those touch paths to browser CI. This is not physical-device or Safari coverage.
- Next build milestone: implement the new Three.js property scene behind explicit activation, keeping the current static fallback and enquiry flow. Production cutover is still out of scope.

## 3 December 2026 — P0-04 Three.js property scene (draft)
- The Astro preview now opts into a Three.js property scene via an explicitly deferred module. Home and Business have distinct silhouettes. Surveillance emphasizes cameras and the conceptual perimeter; Access slides the gate and swings the hinged door; Power emphasizes the roof array and inverter/storage. The scene is illustrative, not an installation plan.
- Native static delivery retains the previous renderer. The Astro scene preserves the poster fallback, named controls, reduced motion, and the existing assessment handoff. Tests verify the new renderer is actually selected, its asset is deferred, offscreen draws stop, and module/WebGL failures preserve the assessment.
- Local Astro build and typecheck, 5 contract checks, and 17 browser scenario groups passed in Chromium with software WebGL. This includes 390 px and 412 px touch tests with synthetic enquiries kept unsent. The lazy renderer measured approximately 123 kB gzip at build time; that is not a field measurement.
- P0-05 cinematic scroll story, physical-device/cross-browser checks and release review remain open. No production merge or cutover.

## 3 December 2026 — interactive device and content expansion
- The Astro candidate has seven fictional camera positions around the full property, including the rear and side paths. Visitors can point at or tap model hardware, use numbered pins, or use the keyboard-accessible device list. Selection turns the model to the feature. Camera cues are illustrative, not footage or a coverage survey.
- Front and side smart locks, the hinged front door, gate and reader have distinct model state. Pathway lights can be toggled under Power. Reduced motion swaps states without eased movement. No WebGL keeps the base image, system tabs and enquiry flow usable.
- Keep the app-owned renderer flag as `data-td-engine`: Three.js writes its own `data-engine` value, so reusing that name previously switched reopened canvases to the old renderer.
- Homepage walkthrough uses Lenis only for desktop wheel easing and ScrollTrigger for decorative chapter movement. Touch, keyboard, native anchors/dialogs, reduced motion and explicit 3D activation remain independent.
- All 16 supporting routes now have draft content; their URLs and noindex are preserved. The draft [secondary page register](SECONDARY-PAGES.md) describes claims/approval boundaries. The [stock photo register](STOCK-PHOTO-REGISTER.md) covers sources, labels, optimization, alt text and the replacement process. Projects contains a labeled concept only until publishable project evidence arrives.
- Preview-only change. Physical-phone and Safari review, approved client imagery, company copy/policy sign-off and release approval remain open.
