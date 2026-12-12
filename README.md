# Boop! Dog shop

A dog-only shop built around real-life mischief. Tap a nose, find a fix for the family sock thief, then take a product through checkout and fulfilment.

![Boop storefront with a golden retriever in turquoise sunglasses](docs/home.webp)

[Full desktop preview](docs/desktop.webp) | [Phone preview](docs/mobile.webp) | [Guide for coding agents](AGENTS.md) | [Image sources and replacement guide](docs/art.md)

## Run it locally

Use Node.js 24.15 or newer in the 24.x line. Run these commands in a terminal.

```sh
git clone https://github.com/cyberpaapi/boop-dog-shop.git
cd boop-dog-shop
npm ci
npm run admin -- owner
npm run dev
```

The admin command generates a new random password and displays it once. Save it privately. Open [the shop](http://127.0.0.1:4173/) and [staff login](http://127.0.0.1:4173/admin) with username `owner`. Running the same admin command again resets that account and signs out its sessions. Stop the server with Ctrl+C. Restart it with `npm run dev`.

For a compiled local preview run `npm run build`, then `npm start`. Rebuild after frontend changes. The development and built servers both use port 4173 by default. Run one at a time.

## Give the team access

Anyone can download the [ZIP](https://github.com/cyberpaapi/boop-dog-shop/archive/refs/heads/main.zip) or clone this public source repository. Each checkout gets its own empty order history and fresh demo catalogue. For changes, fork the repository and send pull requests, or have the owner invite contributors through GitHub repository settings. Keep GitHub logins and tokens private.

Staff accounts belong to the specific running shop. On that server run `npm run admin -- priya` for an individual account or `npm run admin -- priya --remove` to revoke it. Every staff account can manage the entire catalogue and read delivery information. The CLI needs access to the same data directory as the server.

## Try a complete sale

1. Shop by category, search by product or try **Caught in the act**. Hearts save products in this browser. Open an item to copy its link.
2. Add two Blue Hour Collars. Check that the demo subtotal of ₹1,598 earns free shipping. Below ₹1,499, shipping costs ₹99.
3. Enter fictional Indian shipping details with a ten-digit mobile number and six-digit PIN code. The server records a cash-on-delivery order and updates stock. Save the order number and email for tracking.
4. Open **Staff login**, select the order and mark it packed. Add an optional courier reference when shipping, then mark it delivered. Refresh the staff list to fetch new orders. Customers can cancel while an order is placed. Staff can also cancel packed orders. Cancellation releases stock.
5. Open **Products** to change names, descriptions, prices, photos, inventory or visibility. Clear **Visible in shop** to retire an item. Closing an editor preserves its draft on the same browser and origin until saved or discarded. A stale edit cannot overwrite a sale. Keep a copy of your changes before discarding a conflicting draft.

## Commands and storage

| Command | Purpose |
| --- | --- |
| `npm test` | Run API and persistence tests against temporary databases |
| `npm run build` | Compile the storefront and lazy-loaded admin panel |
| `npm run test:browser` | Exercise mobile checkout, staff actions, draft recovery and product links after building. Set `CHROME_PATH` to a local Chrome executable first |
| `npm run format` | Apply Prettier to source and tests |

PowerShell example for the browser test

```powershell
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
npm run build
npm run test:browser
```

Express serves the React app and JSON API on one origin. SQLite and uploaded photos live under `data/` by default. Back up the entire directory while the server is stopped, including SQLite sidecar files if present. Restore a backup into a separate directory and verify the catalogue, staff login and order history. Never commit this folder.

Set environment variables through the shell or host. `DATA_DIR` changes the data location, `PORT` changes the port and `HOST` changes the default loopback binding. Use an absolute data path outside the checkout for a shared installation. No external API key is required.

## Launch scope

This is a working local demonstration. The catalogue, photos, store name, shipping rules and INR prices are samples. Use fictional customer data. There is no real payment collection, courier booking, email service, tax calculation or returns processing. The tracking view reflects staff updates.

Before taking real orders, approve the products and policies, replace demo messaging and data, decide how to reconcile cash or integrate a payment provider, and arrange delivery, notifications and support. Host the built Node app with HTTPS, `SECURE_COOKIE=1`, persistent storage and tested backups. Use a single instance with this SQLite design. Review access, privacy, retention and rate limiting with the actual hosting setup. Keep the development server local. Static GitHub Pages hosting alone cannot run the API. For phone testing away from localhost use an HTTPS preview so checkout can use browser cryptography.
