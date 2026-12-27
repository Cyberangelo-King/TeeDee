# Teedee — Build Journal

**Project:** Teedee Corporate Website and Custom Website CMS  
**Developer:** Angëlo  
**Started:** 24 November 2026  
**Status:** Review candidate verified; production approval pending
**Repository:** Cyberangelo-King/TeeDee  
**Current review branch:** review/teedee-services-dec07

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

## 7 December 2026 — Client review, WhatsApp and Lagos service pages

**Release status:** Review only. The current public deployment from `253071a` and its domain settings were not changed. The separate Netlify review site remains excluded from indexing.

### Implemented

- Replaced the non-working email route with the existing Teedee WhatsApp number. The homepage and Contact page point to the same number. The guided form prepares a message but does not send it; the direct phone link remains.
- Added nine cleared installation photos to the Projects gallery and relevant CCTV and perimeter pages. Added representative photography to the ten service pages without identifying stock imagery as client work. Kept the property explorer described as a model.
- Made the Home, Business and Industrial controls update the homepage image, copy and assessment selection together. Retained reduced-motion and no-JavaScript fallbacks.
- Added Engr. Dare Dada’s on-site portrait to About alongside a client-satisfaction statement written in Teedee’s voice. Kept it unattributed pending approval of his exact quote.
- Placed Teedee’s supplied training and internship flyer on the Training page, with a full-size link, accessible text explaining its topics and a WhatsApp action to confirm dates, venue, fees and requirements.
- Gave all ten existing service URLs unique Lagos-focused titles, headings, descriptions and social images, plus service-specific answers alongside existing FAQs. Checked the Service, WebPage and BreadcrumbList data against the page copy and canonical URLs. Kept the production-domain sitemap and added no new location pages or unconfirmed training venue claims.

### Verification

- Checked all ten hosted review pages for matching title, H1, meta description, structured data and answer text.
- Verified the full-size training flyer and its responsive variants are served byte-for-byte.
- Tested the hosted homepage Business switch and the Contact planner using fictional details. It generated the WhatsApp draft for Teedee with no email option. Nothing was sent.
- Checked image and service coverage, keyboard and touch input at 320–1440px, reduced motion, scroll-linked motion and the static fallback in Chromium. Physical Safari and real recipient delivery were not verified.

### Before production

1. Collect Mr. Dare’s remaining corrections and approve exact quote wording or leave the About statement unattributed.
2. Confirm the WhatsApp recipient and run one approved delivery test.
3. Review and approve the website release separately, then verify production canonicals, robots directives, sitemap, assets and enquiry routing. Do not submit the review sitemap to search engines.
4. After an approved release, confirm Search Console ownership, submit the production sitemap and inspect priority service URLs. Measure indexing and enquiries before claiming search or AI visibility. CMS, account transfer and final handover remain separate.

### Crawl and release files

- Validated the XML sitemap against all 18 indexable paths and matching canonical URLs. `lastmod` is updated only on pages with substantive December 7 edits.
- Prepared production `robots.txt` with the canonical sitemap location. Retained separate crawl exclusion on the review site.
- Added `ai.txt` as a short reference to official site pages and scope. It is not a ranking or indexing control. Search visibility depends on the public pages being crawlable, useful and current, not on having this file.

## 2026-12-07 — Client final-review corrections

- Replaced the About portrait and professional title with the team-at-work photo and “Solutions to your satisfaction”. No attributed quote was added.
- Updated nine installation pages from Lagos-only to Nigeria coverage in visible copy and structured data. International installations are considered on request. Training enquiries do not imply a confirmed venue.
- Named the featured CCTV installation as Ogun State and captioned all nine gallery images, grouped by type of work without guessing clients or locations.
- Preserved sitemap canonicals, WhatsApp routing, and existing hero interactions. Preview retains separate noindex configuration; production release and main branch were not changed.
- Pending: client mission selection, additional gallery photos and explicit go-live sign-off.

## 2026-12-08 — Approved mission and production candidate
- Mr. Dare selected “Plan smarter, Install better, Deliver faster”; published wording is the approved About mission heading. Supporting copy remains unchanged.
- Verified the existing production branch and Netlify project before promotion. The reviewed release tree preserves all 18 public URLs, HTTPS canonicals and sitemap, nine gallery captions, WhatsApp handoff, Nigeria service coverage, the Ogun CCTV example, About team photography and the training page. Review indexing configuration was not copied into production. Test confirmation of WhatsApp inbox receipt is separate from checking the prefilled link; no test message was sent.

## 2026-12-27 — Full-screen logo entrance and post-release repair
- Reviewed the deployed 18-page site, 404 and enquiry flows. Corrected contrast during motion, static/mobile fallback when an enhancement fails, and added Industrial to the contact planner. Preserved lead flow; no real enquiry submitted.
- Replaced the initial hero-contained logo animation with a bounded first-paint full-screen opening using the existing logo and compact local voxel data. Removed persistent replay controls. The homepage remains available beneath it; reduced motion, constrained data/connection, late/engaged visits, or unavailable JavaScript bypass the opening.
- SEO: 404 noindex and accurate homepage/contact sitemap modification dates; retained existing canonical, service schema, robots and published page URLs.
- Current source of truth and reproducible test instructions: docs/BRAND-MOTION.md. Release requires passing checks on the exact proposed candidate.
