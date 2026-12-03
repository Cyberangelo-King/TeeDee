# Secondary-page preview and content gates

The Astro candidate now gives each of the 16 existing supporting routes a page with specific copy and usable navigation. Route slugs and `noindex,nofollow` stay in place; production static placeholder files are untouched and must not be mistaken for the new draft pages.

- **Service directory and 10 service pages:** directory groups the existing service catalogue; details explain questions to consider, what to submit, and where to go next. Assessment links use the service slug as an allowlisted prefill and do not send a message.
- **About and Industries:** use the already established security/power/access offer and illustrate planning by property type. No customer, company-history or sector claim is added.
- **Projects:** shows the named conceptual property only. Add real projects only after checking descriptions, consent, claims and image permissions. Stock photos do not count as project evidence.
- **Contact and Privacy:** preserve contact details already present in the existing website. The privacy preview describes the current local draft flow and third-party handoff. Confirm the contact routes, company privacy contact, any analytics, and data processing/retention wording before production.
- **Stock imagery:** shared manifest at `website/src/data/stock-photo-map.ts`; the visible label always differentiates stock from site photos. Replace via the stock photo register when approved media arrives.

Implementation: `website/src/pages/[...slug].astro` uses the collection IDs and service ordering, `website/src/data/subpage-content.ts` holds the editorial copy and photo roles, and `website/src/components/SubpageFrame.astro` provides the scoped visual and navigation template. The existing homepage enquiry form remains the only website form.
