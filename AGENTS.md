# Working on Ohh My Dog India

## Purpose and experience

Ohh My Dog India helps people meet and adopt dogs. Keep the homepage centred on adoption. Merchandise is a separate shopping flow. Clinic, Spa, Cafe and Boarding collect availability requests. Animal Police covers volunteering and fostering as a separate initiative linked in the menu and footer. Keep it outside the homepage sequence. Contact messages are a distinct request type. Preserve the names in [the page guide](docs/pages.md). Use fictional details for testing and keep demo disclaimers until operators can receive and fulfil real requests.

Use the portrait and landscape artwork as separate compositions. Hero movement and scroll zoom use GSAP ScrollTrigger. Keep the pause control, image dimensions, matchMedia cleanup, reduced-motion fallback and high-priority opening image. See [the art notes](docs/art.md).

The shop has its own voice. The client likes weird dog behaviour, expressive close-up portraits and unusual colours. The first screen pairs a photoreal dog with a retro poster. Category photos get close to the lens. In Caught in the act, a squat leads to poop bags, a lifted leg to a lead, a stolen sock to a tug and a belly-up nap to a bed. Keep the humour in browsing and use plain, precise language for money, order status and staff controls.

Preserve the established storefront on maintenance tasks. Aryan requests Hallmark for new websites from scratch. Use it for changes to this existing site only if explicitly asked. Keep the four collections, phone composition, keyboard focus indicators, manual carousel controls, reduced-motion support and usable touch targets. Use original or licensed pictures. Keep private briefs, recordings, personal paths and invitation URLs out of this public repository.

## Map

| File | Responsibility |
| --- | --- |
| `src/main.jsx` | Route split between the adoption site, shop and staff panel |
| `src/Site.jsx`, `src/site.css` | Navigation, responsive artwork, animation, adoption home, service pages and Animal Police |
| `src/Chapters.jsx`, `src/chapters.css` | Scroll scenes, adoption introduction, energy-based suggestions, individual service portraits, in-stock products and shared logo styles |
| `src/MenuButton.jsx`, `src/menu.css` | Colour, portrait and icon choices shared by page navigation and the shop menus. Map new routes by path. Preserve current-page and focus indicators. |
| `src/PortalNav.jsx` | Full menu, direct adoption entry and contact enquiries |
| `src/Adoption.jsx` | Directory, profiles, saved dogs, applications and request lookup |
| `src/PupScenes.jsx`, `src/DogLife.jsx`, `src/scenes.css` | Service planners, photo sheets, adoption filters, comparison, kit suggestions, checklists and contact topic selection. |
| `src/Guide.jsx`, `src/guide.css` | Inline forms, visit preparation, per-service questions and responsive layouts. Keep jump buttons attached to the visible form and retain the direct header application dialog. |
| `src/Intake.jsx` | Staff request review and dog profile editor |
| `server/adoption.js` | Additive migration, demo dogs, applications, status lookup and dog edits |
| `src/Home.jsx` | Masthead, shipping message, categories, swipeable dog portraits and nose interaction |
| `src/Store.jsx` | Catalogue, recommendations, search, product links, local bag and wishlist, checkout and tracking |
| `src/Admin.jsx` | Login, metrics, product drafts, uploads and order processing |
| `src/common.jsx` | Dialog, field, API client, browser storage, INR formatting and order views |
| `src/tokens.css`, `src/base.css`, `src/style.css` | Palette, fonts, spacing, accessibility and components |
| `server/index.js` | Express, headers, static files, Vite middleware in development |
| `server/db.js`, `server/seed.js` | Shared schema, password hashing, first-run inventory |
| `server/local.js`, `server/cloud.js`, `api/server.js`, `vercel.json` | SQLite locally, Postgres on Vercel and the production API entry point. Await all database calls. Keep local transaction callbacks free of other asynchronous work. |
| `server/api.js` | Public and authenticated endpoints, validation, uploads and state transitions |
| `server/admin.js` | Local operator CLI for provisioning, resetting and removing staff |
| `test/` | Node API tests and an isolated browser journey |

A planner action fills the visible form and keeps user edits. Never submit a request from a planner or save personal information in a checklist. Keep kit product IDs aligned with the catalogue and use live stock and pricing. Support the local and reduced-motion experiences. When testing status changes, use the isolated browser test with sample records.

## Workflow

Read README.md and docs/pages.md first. Use Node 24.15+, npm ci and npm run dev. Restart after backend changes. Never run account resets against a shared store for testing. Set DATA_DIR to a disposable private directory outside the checkout for manual tests. The automated tests create their own temporary directories.

- Run `npm test`, `npm run build` and, with CHROME_PATH configured, `npm run test:browser`. Check the bag and dialogs at 320, 375, 768 and 1440 CSS pixels. Refresh docs previews after visual changes.
- Keep the lockfile. Do not commit data, uploads, environment files, generated credentials, order exports or dependency folders. Inspect the staged diff and file list before publishing.
- Maintain a single continuous homepage with a distinct scroll treatment per service. Keep navigation and forms usable without motion. A change to a service must update the route, menu, art pair, scene copy, request validation and staff filters. The adoption header opens the same form as a profile, with a selector when the dog is unknown. The energy picker only suggests available dogs. Product IDs used in the homepage portrait pairings must stay aligned with the catalogue. Disabled or sold-out products fall back to available gear.
- Product changes normally go through staff tools. Seed data applies once per database. Schema changes need an explicit migration and a backup plan. Never delete a working database to force reseeding.
- For a collection change update categories in Home, validation in the API, the matching lowercase image in public, demo products, recommendations and tests together. The campaign and behaviour photos live separately from editable item images.
- Money uses whole INR. Keep shipping and checkout copy consistent with server pricing and tests. If adding fractional amounts migrate all persisted and displayed values together.

## Data flow and invariants

The same origin serves GET /api/products, POST /api/orders, POST /api/track and POST /api/cancel. POST /api/login issues a random HttpOnly eight-hour session cookie. Staff endpoints under /api/admin require a valid session. All POST requests use the X-Boop header. Keep API calls same-origin. Keep the original header, session cookie and boop.* storage keys for compatibility. The dashboard fetches a snapshot of dogs, applications, products and orders on refresh. Plan pagination before supporting high volumes.

GET /api/dogs exposes available profiles. POST /api/applications validates consent, contact fields, an available dog for adoption or service dates in India. Keep retries idempotent. POST /api/applications/track requires reference and email. Return only the reference, subject, kind, status and timestamps. Never send applicant contact details or the message in this response. Staff writes to /api/admin/dogs/:id and /api/admin/applications/:id rely on the session middleware already mounted in server/api.js. Preserve middleware order and checks on the prior version or status. A staff decision on an application does not automatically change a dog listing. Change it separately after placement.

Dog favourites and the latest application reference stay in this browser. Staff must keep all uploads public-safe. Do not publish applicant details, photos submitted for private review, login files or NGO certificates in the repository. Do not promise emergency help, automatic booking or tax deductions.

The browser sends item IDs, quantities, expected prices and a retry UUID. The server validates stock and prices inside one immediate transaction, snapshots line items, computes shipping and deducts inventory. A matching retry returns the original order. Keep writes atomic. Never trust a total or admin flag supplied by a browser. A sale or cancellation increments the product version. Staff saves must continue rejecting stale versions. Await database operations only inside the shared transaction helper.

Valid transitions are Placed → Packed → Shipped → Delivered. Placed and Packed may move to Cancelled exactly once. Customers can only cancel Placed orders. Public tracking requires both email and the random order reference and omits the delivery address. Preserve the order snapshot when changing the catalogue.

Guest bag, wishlist, last order reference, retry fingerprint and per-user product drafts use browser storage. Orders and inventory live on the server. Drafts are local to that browser and may remain after logout. Use individual browser profiles on shared devices. Uploaded product pictures are public and re-encoded as WebP. Never use customer data or private documents as product media.

Production integrations, including verified payments and courier updates, are pending. Never mark a payment successful from a browser redirect alone. See README.md for deployment constraints.
