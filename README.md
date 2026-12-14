# Ohh My Dog India

A puppy and dog adoption site for Mumbai. Scroll through the introduction, adoption profiles, activity matching, clinic, spa, cafe, boarding and merchandise. The menu also links to Animal Police, a separate initiative for volunteering and fostering. A shared staff dashboard handles requests, contact messages and orders. This is a working demo with fictional dog listings and sample products.

**[Public demo](https://ohh-my-dog-india.vercel.app)** · **[Page-by-page guide](docs/pages.md)** · [Meet the dogs locally](http://127.0.0.1:4173/adopt) · [Merchandise](http://127.0.0.1:4173/merchandise)

![Chutney peeking into the Ohh My Dog India homepage](docs/home.webp)

[Full desktop preview](docs/desktop.webp) | [Phone preview](docs/mobile.webp) | [Guide for coding agents](AGENTS.md) | [Image sources and replacement guide](docs/art.md)

Try [a table for two and a dog](https://ohh-my-dog-india.vercel.app/cafe), [the adoption directory](https://ohh-my-dog-india.vercel.app/adopt) or [a first walk kit](https://ohh-my-dog-india.vercel.app/merchandise). Packing and homecoming checklists are saved on your device. Planner suggestions stay editable until the visitor submits a request.

## Vercel deployment

The Vite build serves the storefront. The rewrites in `vercel.json` send API and upload requests to Express in `api/server.js`. Production uses Neon Postgres in Singapore and stores compressed public photos in the photos table. Local SQLite and production data are separate. Only use sample details in this demo. The staff area is at /admin.

For a new environment, provision an isolated Postgres database. Set DATABASE_URL and a sensitive STAFF_HASH in Vercel. Generate the initial owner password and salted hash locally using the following command in a private terminal. Save the first line in a password manager and use only the second for STAFF_HASH. Never commit the output.

```sh
node -e "const c=require('node:crypto'),p=c.randomBytes(24).toString('base64url'),s=c.randomBytes(24).toString('hex'); console.log(p);console.log(s+':'+c.scryptSync(p,s,64).toString('hex'))"
```

Deploy the main branch to production using Node 24.x. A fresh database seeds owner once. Later rotations require updating salt and hash in admins and deleting that account’s sessions in one transaction using the database console. Update the secret and retire old builds as part of rotation. Check direct navigation to /cafe, /api/dogs and /admin after each release. Configure separate environment values and an isolated database before enabling previews. Do not point previews at production.

## Run it locally

Use Node.js 24.15 or newer in the 24.x line. Run these commands in a terminal.

```sh
git clone https://github.com/cyberpaapi/boop-dog-shop.git
cd boop-dog-shop
npm ci
npm run admin -- owner
npm run dev
```

The admin command generates a new random password and displays it once. Save it privately. Open [the homepage](http://127.0.0.1:4173/) and [staff login](http://127.0.0.1:4173/admin) with username `owner`. Running the same admin command again resets that account and signs out its sessions. Stop the server with Ctrl+C. Restart it with `npm run dev`.

For a compiled local preview run `npm run build`, then `npm start`. Rebuild after frontend changes. The development and built servers both use port 4173 by default. Run one at a time.

## Give the team access

Anyone can download the [ZIP](https://github.com/cyberpaapi/boop-dog-shop/archive/refs/heads/main.zip) or clone this public source repository. Each checkout gets its own empty order and application history, six sample dogs and a fresh demo catalogue. For changes, fork the repository and send pull requests, or have the owner invite contributors through GitHub repository settings. Keep GitHub logins and tokens private.

Staff accounts belong to the specific running site. On that server run `npm run admin -- priya` for an individual account or `npm run admin -- priya --remove` to revoke it. Every staff account can manage all records and read applicant and delivery information. The CLI needs access to the same data directory as the server.

## Try an adoption

Select **Apply to adopt** (or **Adopt** on a phone) in the header and choose a dog, or open Chutney’s profile from the homepage, save him and apply with sample details. Copy the reference and enter it with your email on **Track request**. Open **Staff login → Requests** to update the status. Check the reference again to see the change. Use **Dogs** to add a listing, change its story, upload a public picture or mark a dog as adopted. See the [page guide](docs/pages.md) for service and welfare requests.

## Try a complete sale

Open **Merchandise** from the main menu.

1. Shop by category, search by product or try **Caught in the act**. Hearts save products in this browser. Open an item to copy its link.
2. Add two Blue Hour Collars. Check that the demo subtotal of ₹1,598 earns free shipping. Below ₹1,499, shipping costs ₹99.
3. Enter fictional Indian shipping details with a ten-digit mobile number and six-digit PIN code. The server records a cash-on-delivery order and updates stock. Save the order number and email for tracking.
4. Open **Staff login → Orders**, select the order and mark it packed. Add an optional courier reference when shipping, then mark it delivered. Refresh the staff list to fetch new orders. Customers can cancel while an order is placed. Staff can also cancel packed orders. Cancellation releases stock.
5. Open **Products** to change names, descriptions, prices, photos, inventory or visibility. Clear **Visible in shop** to retire an item. Closing an editor preserves its draft on the same browser and origin until saved or discarded. A stale edit cannot overwrite a sale. Keep a copy of your changes before discarding a conflicting draft.

## Commands and storage

| Command | Purpose |
| --- | --- |
| `npm test` | Run API and persistence tests against temporary databases |
| `npm run build` | Compile the adoption pages, storefront and staff tools |
| `npm run test:browser` | Exercise scroll zoom, mobile images, adoption, boarding, tracking, checkout, staff actions, draft recovery and product links after building. Set `CHROME_PATH` to a local Chrome executable first |
| `npm run format` | Apply Prettier to source and tests |

PowerShell example for the browser test

```powershell
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
npm run build
npm run test:browser
```

Express serves the React app and JSON API on one origin. SQLite and uploaded photos live under `data/` by default. Back up the entire directory while the server is stopped, including SQLite sidecar files if present. Restore a backup into a separate directory and verify dog listings, applications, the catalogue, staff login and order history. Never commit this folder.

Set environment variables through the shell or host. `DATA_DIR` changes the data location, `PORT` changes the port and `HOST` changes the default loopback binding. Use an absolute data path outside the checkout for a shared installation. No external API key is required.

## Launch scope

This is a working demonstration. Listings, service forms, the catalogue, photos, shipping rules and INR prices are samples. Staff handle follow-up manually. Before going live, verify placements, NGO documentation and service details with the operator. See the [launch checklist](docs/pages.md#names-and-launch-checks). Use fictional customer data. There is no real payment collection, courier booking, email service, tax calculation or returns processing. The tracking view reflects staff updates.

Before taking real orders, approve the products and policies, replace demo messaging and data, decide how to reconcile cash or integrate a payment provider, and arrange delivery, notifications and support. Host the built Node app with HTTPS, `SECURE_COOKIE=1`, persistent storage and tested backups. Use a single instance for local SQLite. On Vercel, configure shared rate limits, database backups and upload quotas before accepting live traffic. Review access, privacy, retention and rate limiting with the actual hosting setup. Keep the development server local. Static GitHub Pages hosting alone cannot run the API. For phone testing away from localhost use an HTTPS preview so checkout can use browser cryptography.
