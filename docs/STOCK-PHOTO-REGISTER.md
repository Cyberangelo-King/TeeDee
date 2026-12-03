# Temporary website photography register

These locally served WebPs are **editorial stock illustrations**, not photographs of Teedee jobs, staff, customers, products the company supplied, or the company's office. Keep the visible stock caption and do not present an image as a testimonial, client endorsement, or project proof. The stock files are part of a designed website, not downloadable standalone stock. All five were checked against their original Pexels listings on 3 December 2026. The listings mark the images free to use under the [Pexels License](https://www.pexels.com/license/), which allows commercial use and modification without mandatory attribution. The photographer credits below are retained for provenance.

| Manifest key | Local WebP under `site/assets/stock/` | Photographer and original listing | Variant size | Intended context |
|---|---|---|---:|---|
| surveillance | `cctv-modern-building-facade.webp` | Jan van der Wolf, [The Facade of a Building with a Security Camera](https://www.pexels.com/photo/the-facade-of-a-building-with-a-security-camera-12571569/) | 1200 × 800 | CCTV or general surveillance illustration |
| access | `smart-door-lock-entry.webp` | Joppe Beurskens, [Woman Entering a House](https://www.pexels.com/photo/woman-entering-a-house-6689288/) | 1440 × 960 | Keypad or electronic lock entry illustration |
| power | `rooftop-solar-array.webp` | Stefan de Vries, [Modern Home with Rooftop Solar Panels](https://www.pexels.com/photo/modern-home-with-rooftop-solar-panels-29206495/) | 1280 × 960 | Rooftop solar illustration; no output claim |
| property | `modern-residential-property.webp` | Max Vakhtbovych, [Modern House Exterior Design](https://www.pexels.com/photo/modern-house-exterior-design-8134821/) | 1440 × 961 | Residential context; not a Teedee installation |
| business | `lagos-commercial-building-dusk.webp` | Ebenezer Idowu, [Exterior of a Modern Office Building](https://www.pexels.com/photo/exterior-of-a-modern-office-building-20430714/) | 854 × 1280 | Commercial context in Lagos; not a client or office claim |

The photo transform applies EXIF orientation, scales down, and encodes WebP without copying the source metadata. There are no external photo fetches at runtime. The Astro build copies `site/assets/` into its static output; pages select images by key in `website/src/data/stock-photo-map.ts`.

## Replacing a stock slot with an approved photograph

1. Keep any original off the website while checking what is publishable. Record what the image actually shows, who owns it, permission to publish, the scope of any permission, required credit, and approvals for identifiable people, premises or brands.
2. Name the approved derivative in lowercase kebab case for the actual subject, such as `cctv-exterior-dome-installation-01.webp`, not for the client unless naming permission is explicit. Do not publish images with passwords, screens showing private feeds, precise security layouts, personal data, or unnecessary location metadata.
3. Preserve the semantic slot where it still fits. Update the manifest URL, alt text, width, height, focal position and visible caption together. Do not remove “Illustrative stock photo” unless the replacement is both approved and accurately represented; add project evidence separately rather than relabelling an image as proof.
4. Log the replaced source and the new approval in project records. Check the desktop and mobile crop, social previews if a photo is shared there, route builds, and all usages before removing an old asset. Do not commit full-size originals by default.
