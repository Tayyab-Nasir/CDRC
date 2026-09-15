# Canadian Design Resource Center

A Sites website for CDRC, using the existing business logo, contact details, service content and original project imagery from https://canadiandesignresourcecenter.com/.

## Experience

Home, studio, expertise, portfolio, four project galleries, contact and privacy pages. GSAP and Lenis provide scroll choreography; a lazy-loaded Three.js image shader responds to pointer movement. Keyboard-accessible gallery and navigation dialogs use the bundled Radix primitives. The system reduced-motion preference is respected, with an explicit persistent override in the footer.

Design direction: editorial architecture. Mineral paper, deep olive-charcoal, muted bronze, DM Sans and Italiana. The visual anchor is large photographic composition paired with contrasting sans and italic display typography. Reference inspiration: Kononenko Group, ERA Residence and Belgrade Arbor; no reference imagery or source code was copied.

## Enquiries

POST /api/contact validates and stores enquiries in the private D1 enquiries table. It includes bounded request-body reading, an origin check, honeypot, email-based rate limiting and payload-aware idempotency. Saved enquiries can be retrieved by the site owner through the Sites database tools. This version does not send email notifications; direct mailto links open an email addressed to the studio. Do not describe a saved enquiry as an email delivery.

## Development

Use npm ci, npm run dev and npm run build. The runtime is Vinext on Cloudflare Workers. Logical database binding: DB. Apply the generated local migration as described by the Sites workflow before running form tests.

With the local server running, node tests/contact-smoke.mjs checks all routes and verifies validation, request limits, persistence and retry handling. It writes synthetic records only to localhost. Deployment applies schema migrations to the hosted database; it does not copy the local test records.

Original images are kept in the task scratch directory. Optimized WebP assets are shipped under public/images. Generated images were not needed.
