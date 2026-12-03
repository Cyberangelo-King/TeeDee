# Teedee — Build Journal

**Project:** Teedee Corporate Website and Custom Website CMS  
**Developer:** Angëlo  
**Started:** 24 November 2026  
**Status:** Project foundation / initial documentation  
**Repository:** Cyberangelo-King/TeeDee  
**Working branch:** docs/initial-project-foundation

This journal records actual work, decisions, discoveries, verification, failures and next steps in chronological order. It is not a planning wishlist. Planned work belongs in the roadmap and master to-do register.

---

## 24 November 2026 — Repository Review and Initial Project Foundation

### 1. Purpose of today's work

Today I began establishing the project baseline before moving further into implementation. The aim was to make the engagement understandable and governable: what we are building, why we are building it, what is included, what depends on Teedee, how the system should be engineered and how another developer can eventually take over.

### 2. Repository inspection

I inspected the existing GitHub repository and its main branch rather than treating the work as a blank project.

The repository already contains a Next.js 15 / React 19 / TypeScript corporate website, route-based pages, reusable components, local content modules, existing brand and service assets, a GitHub Actions build workflow and Netlify static-export configuration.

I also reviewed the older project build pack and reference documents under archive/. Those documents contain useful brand, content, website and wider digital-ecosystem thinking. I treated them as historical reference material because some earlier scope assumptions differ from the current agreement.

### 3. Important technical finding

The current application is configured for static export. Its Next.js configuration uses output: export, while Netlify publishes the generated out directory.

That is a significant architecture constraint for the custom CMS. The CMS needs secure authentication, protected content changes, a publication mechanism and a reliable way to make published content available to the public website. I therefore recorded a required proof of concept before committing to the CMS hosting and rendering approach.

### 4. Important functional finding — enquiry flow

While inspecting the contact form, I found that the current submit handler changes the interface to a success state after a short client-side timeout. The observed handler does not send the submitted data to a server, database or form provider. The WhatsApp action is a separate step that the visitor must choose.

This creates a risk that a visitor may believe an enquiry has been received when no company-side delivery has occurred. I recorded it as a P0 launch blocker. The production enquiry path must be implemented and tested end-to-end, or the interface must transparently tell the visitor that they still need to send the WhatsApp message.

### 5. Ownership and governance finding

The current repository is public and is owned by my personal GitHub account. The agreed target is for Teedee to own the production infrastructure and for me to work through named, authorised access. Repository transfer, visibility, Netlify ownership, domain ownership and database ownership remain tasks; they have not been completed by this documentation pass.

### 6. Documentation prepared

I prepared the initial documentation set in the working branch. It includes:
- project charter, brief, scope, assumptions and governance;
- PRD and information architecture;
- content and asset production plan;
- TRD, architecture overview, security/privacy baseline and decision log;
- existing-state and gap assessment;
- SEO/AEO/GEO and design/motion direction;
- roadmap, master to-do, risk register and acceptance plan;
- infrastructure ownership, domain/launch and environment configuration plans;
- content approval register;
- separate final-handover documentation index.

The documents distinguish confirmed facts from proposals and pending company decisions. They do not represent unimplemented features as complete.

### 7. Verification completed today

- Confirmed repository name, visibility, owner and default branch.
- Inspected the recursive main-branch file tree.
- Read the current README, package manifest, Netlify configuration, Next.js configuration, CI workflow and representative route/form files.
- Reviewed existing archived project specifications and strategic proposal.
- Created a dedicated documentation working branch from main.
- Created the initial documentation files as Git objects for a single documentation commit.

### 8. Outstanding items

- The initial documentation branch still requires its commit and pull-request review/merge.
- CEO approval of the project charter, scope and PRD is pending.
- Official company facts and content approvals are pending.
- Company administrative email and recovery custodians are pending.
- GitHub organisation/repository ownership decision is pending.
- Domain selection and purchase approval are pending.
- Netlify team ownership and CMS deployment proof of concept are pending.
- Database/Auth/Storage provider and budget are pending.
- The enquiry submission defect remains unresolved.
- CMS roles, content types and workflow require approval.

### 9. Next steps

1. Commit the initial documentation set and open a pull request for review.
2. Review the scope and requirements with Teedee's authorised representative.
3. Confirm the company account owner, content approver and CMS owner.
4. Prioritise the enquiry flow and prove the CMS deployment architecture.
5. Build the content, domain and media workstreams into the delivery plan.

---

## Journal rules

- Date every entry.
- Write in first person and describe what actually happened.
- Record technical decisions with reasons and consequences.
- Record failed attempts and corrections honestly.
- Include tests and verification evidence.
- Keep outstanding work visible.
- Do not rewrite earlier entries to make the project appear smoother than it was.

---

## 30 November 2026 — Intelligence in Motion, increment 1

I verified the GitHub main SHA and the currently published Netlify deploy match. I created the requested isolated branch. Direct shell cloning failed with DNS resolution (github.com), so I used the authenticated GitHub connector to preserve forward progress. No local full checkout, dependency installation, baseline screenshot or browser performance measurement has been verified in this increment.

I corrected hero/explorer Surveillance labels, footer legal identity and Organization metadata. I also corrected source-level lifecycle defects: visibility events previously could wake an offscreen scene; auto orbit could be started under reduced motion and could compete with manual input; a pending dynamic import could attach after pagehide. Added a responsive adjustment and contract regression tests. CI now targets the actual static site, not legacy Next.js. These are source-level changes awaiting CI and browser verification.

Architecture: Astro is preferred pending a reproducible proof of concept and visual/functional parity. No framework migration, Three.js rebuild, GSAP/Lenis integration, complete fence, smart door or power redesign is claimed in this commit. See docs/INTELLIGENCE-IN-MOTION.md for the gate status, baseline, risks and next actions. Production remains unchanged.

### First increment verification / browser test continuation
I checked GitHub Actions run 46524912178 and job 142223238886 logs: static preflight passed (31 files, 18 pages), 5 Node contract tests passed, 0 failed. Netlify preview deploy 6b0df513321ddb5d7bda2fd4 is ready for commit 4f7effa00ce613533d6c5ede819b76af9c5979c1; draft PR #9, no production release. To address the local DNS limitation, I added a pinned Chromium Playwright CI suite with baseline archive, responsive screenshots, real tab/3D/form/menu/fallback interactions and local lab metrics. The browser suite is not yet claimed passed; inspect the new CI run and artifacts.

### Browser runner compatibility correction
CI run 46525424203: static checks passed; browser job failed before testing because ubuntu-latest resolved to Ubuntu 26.04, unsupported by Playwright 1.57.0. I pinned only the browser job to ubuntu-24.04 and retained the same test runner and assertions. No browser test was recorded as passed from the failed run.

## 1 December 2026 — Phase 1 architecture candidate
I verified CI 46525551450 succeeded: 5 contract tests, 27 Chromium scenario groups, all six widths; screenshot artifact 15430260898. Local GitHub/npm DNS still fails, so I use authenticated GitHub changes and remote CI for dependency resolution, typecheck, build and parity. I created website/ Astro candidate, extracted existing copy into validated records, reused CSS and native 3D, and added isolated motion compatibility probe. ADR-001 remains proposed. No production change. Lockfile must be captured from CI registry resolution and committed before acceptance.

### Architecture candidate CI correction
Run 46582947600 resolved npm dependencies and completed npm ci; astro check found one error: process is not defined in the QA route's TypeScript context. Astro also excludes underscore-prefixed routes. I isolated the probe in src/qa and generate a temporary route only for the separate compatibility build, with cleanup in finally. I retrieved the exact registry-generated package-lock.json from CI, validated its JSON and recorded it in source control. Next CI uses npm ci directly. The failed typecheck was not marked passed.

## 3 December 2026 — Hosted architecture preview
I verified CI run 46583094772 at c72552b: build, browser and astro jobs passed, including visual/semantic parity and compatibility. I checked Netlify directly: preview 6b0e5ac3b4c1a9a10c8eb0dc was canceled at change detection, while production remained 6b0d2a09e14c75ee94670d2f. I added a PR-preview-only Astro build context using the committed lockfile and existing static preflight. Production defaults, security headers and redirects were preserved. Hosted build verification remains pending; no release authorization or complete 3D redesign is claimed.

### 3 December 2026 — Three.js explorer increment
Built the conceptual home/business diorama for the isolated Astro candidate. Connected the Surveillance, Access and Power tabs to scene highlights, with a sliding gate and a hinged entry door in Access. The new renderer is loaded only on request; the poster, existing assessment flow and production deployment remain independent. Validated the locked Astro build, keyboard/touch controls, failed-import and no-WebGL fallback, and the unsent enquiry preview. See [the execution log](docs/INTELLIGENCE-IN-MOTION.md) for remaining release gates.

### 3 December 2026 — interactive walkthrough and supporting pages
Expanded the conceptual estate model with seven individually explorable cameras, separate gate/reader and lock actions, a lighting demo, progressive input and desktop/mobile affordances. Added the three-chapter Lenis/ScrollTrigger walkthrough and replaced the 16 secondary placeholders with useful draft pages. Kept all stock photos labeled and logged for clean replacement; enquiry links preselect existing service options without transmitting anything. See the [execution log](docs/INTELLIGENCE-IN-MOTION.md), [page inventory](docs/SECONDARY-PAGES.md) and [image register](docs/STOCK-PHOTO-REGISTER.md).

### 3 December 2026 — expressive motion, About and Contact
Expanded the Astro preview with GSAP ScrollTrigger and hero/subpage parallax while preserving reduced motion, native input and explicit Three.js activation. Drafted the About story, mission, vision and working principles from the supplied company profiles and discovery constraints. Added a three-step Contact planner with service prefill, local review and deliberate draft handoff; testing does not send enquiries. See [motion and contact](docs/MOTION-AND-CONTACT.md) and [company copy review](docs/COMPANY-COPY-REVIEW.md) for scope, approvals and next steps.

### 2026-12-03 | FAQ, buyer education and search foundations
Added a general FAQ hub, ten scenario-led service guides with handover checks and 30 tailored answers, plus canonical metadata, service and breadcrumb entities, and a fail-closed production indexing gate. This leaves the legacy production target unchanged. Founder inputs, project evidence, and the launch and measurement sequence are in [Search and FAQ](docs/SEARCH-AND-FAQ.md).
