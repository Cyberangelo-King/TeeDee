# Motion, company story and guided Contact

Status: draft in the Astro pull-request preview. This increment does not change the production branch or configure an enquiry backend.

## Motion direction

- The hero image responds to scroll as its own layer, with a short headline entrance and light sweep on arrival. Direct deep links skip the arrival sequence.
- ScrollTrigger animates illustrations and accent rules through the three home walkthrough chapters, and reveals service rows and marked editorial sections. Supporting-page photos move within clipped frames. Images retain descriptive alt text and stock captions.
- Lenis smooths wheel input on the desktop homepage only. Touch, hash navigation, keyboard scrolling, dialogs, Contact fields and canvas gestures remain native. Scrolling cannot activate the Three.js renderer or change which explorer system is selected.
- The motion module is dynamically imported when the page opts in and the visitor allows motion. Reduced motion and no JavaScript leave page content and working links in place. Runtime preference changes clean up effects.

## Contact behavior

- The Contact planner collects the service, property type, general area and job context, then asks for name and one preferred reply channel. A service page can preselect an existing service by id; unsupported ids are ignored.
- Review builds a draft locally. Copy, WhatsApp and email are explicit choices. Neither advancing the form nor reviewing it sends data or books an appointment. Direct phone, WhatsApp and email links remain available when JavaScript is unavailable.
- The form has no backend, lead inbox, storage integration or automated email send. Confirm preferred production lead handling, retention and recipients separately before changing that model.
- Use synthetic inputs in QA. Verify addresses and draft links without opening or delivering external test enquiries.

## Evidence and release gates

- [Company-copy review](COMPANY-COPY-REVIEW.md) tracks the source basis and decisions for the proposed mission, vision and principles.
- Sensible next addition: two or three approved project stories that identify the customer problem, what was installed, and the result that may be stated. Obtain image and site permissions before using actual client work. Retain [stock labels and provenance](STOCK-PHOTO-REGISTER.md) until replacement.
- Before release, confirm active audiences and locations, company wording, aftercare, current contact destinations, and the approved privacy notice. Review motion and enquiry on physical phones and Safari before the production cutover.
