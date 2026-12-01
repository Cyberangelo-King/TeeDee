# Astro public website candidate

Isolated migration candidate. Current production remains on site/ until proof passes. Node 22.12+ (22.x): npm ci, npm run check, npm run build, npm run preview. Build creates dist/. Existing static assets and legacy JS are staged from ../site without duplicating binaries; HTML is generated from Astro components and validated collections. npm run build:compat generates separate dist-compat/ with an internal Three.js/GSAP/ScrollTrigger/Lenis smoke probe; never publish it. No server adapter or CMS infrastructure. Pending pages remain unindexed.
