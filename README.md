# Canadian Design Resource Center

A Sites website for CDRC, using the existing business logo, contact details, service content and original project imagery from https://canadiandesignresourcecenter.com/.

## Experience

Home, studio, expertise, portfolio, four project galleries, contact and privacy pages. GSAP and Lenis provide masked word reveals, animated counters, scroll choreography and a persistent cursor follower. A lazy-loaded transparent Three.js contour shader responds to pointer movement without resampling the photographs. The original transparent PNG appears in the header, menu, footer, rotating watermark and finite branded introduction. Keyboard-accessible gallery and navigation dialogs use the bundled Radix primitives. System reduced-motion is respected, with persistent controls in the header and footer.

Design direction: editorial architecture. White, black and the original logo's muted light gold (#B1A08F), DM Sans and Italiana. Main copy is 18–19px, with larger headings and 14px regular labels. The visual anchor is large photographic composition paired with contrasting sans and italic display typography. Reference inspiration: Kononenko Group, ERA Residence and Belgrade Arbor; no reference imagery or source code was copied.

## Enquiries

POST /api/contact validates and stores enquiries in the private D1 enquiries table. It includes bounded request-body reading, an origin check, honeypot, email-based rate limiting and payload-aware idempotency. Saved enquiries can be retrieved by the site owner through the Sites database tools. This version does not send email notifications; direct mailto links open an email addressed to the studio. Do not describe a saved enquiry as an email delivery.

## Development

Use npm ci, npm run dev and npm run build. The runtime is Vinext on Cloudflare Workers. Logical database binding: DB. Apply the generated local migration as described by the Sites workflow before running form tests.

With the local server running, node tests/contact-smoke.mjs checks all routes and verifies validation, request limits, persistence and retry handling. It writes synthetic records only to localhost. Deployment applies schema migrations to the hosted database; it does not copy the local test records.

Original photographs are delivered byte-for-byte as JPGs under public/images to avoid additional compression. No higher-resolution originals were found: project hero images are 1500×1000 and most gallery files are 700×400. Gallery enlargement is capped where possible. Truly sharper HD imagery requires the client's original photographs or renders; no AI-reconstructed project details are presented as real work. The website uses the exact original transparent PNG logo; experimental AI logo edits were rejected.
