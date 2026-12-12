// Runs only against a temporary copy of the shop. Set CHROME_PATH first.
import puppeteer from "puppeteer-core";
import { mkdtempSync, rmSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { createServer } from "node:net";
const probe = createServer().listen(0, "127.0.0.1");
await once(probe, "listening");
const port = String(probe.address().port);
probe.close();
process.env.DATA_DIR = mkdtempSync(join(tmpdir(), "boop-browser-"));
const { setAdmin, db } = await import("../server/db.js");
const password = randomUUID();
setAdmin("qa", password);
db.close();
const server = spawn(process.execPath, ["server/index.js"], {
  env: { ...process.env, HOST: "127.0.0.1", PORT: port },
});
let browser;
try {
  await once(server.stdout, "data");
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH,
    headless: true,
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const base = "http://127.0.0.1:" + port;
  const click = async (selector) => {
    await page.waitForSelector(selector, { visible: true });
    await page.locator(selector).click();
  };
  const text = async (s) =>
    page.waitForFunction((txt) => document.body.innerText.includes(txt), {}, s);
  const button = async (label) => {
    await page.waitForFunction(
      (l) =>
        [...document.querySelectorAll("button")].some(
          (el) => el.innerText.trim() === l && el.offsetWidth && !el.disabled,
        ),
      {},
      label,
    );
    await page.evaluate(
      (l) =>
        [...document.querySelectorAll("button")]
          .find(
            (el) => el.innerText.trim() === l && el.offsetWidth && !el.disabled,
          )
          .click(),
      label,
    );
  };
  await page.goto(base, { waitUntil: "networkidle0" });
  for (const width of [1920, 1440, 1024, 820, 768, 430, 390, 375, 320]) {
    await page.setViewport({ width, height: 840 });
    assert.equal(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.querySelector(".primary").getBoundingClientRect().bottom <=
            innerHeight,
      ),
      true,
      "layout " + width,
    );
  }
  await page.setViewport({
    width: 375,
    height: 812,
    isMobile: true,
    hasTouch: true,
  });
  await page.reload({ waitUntil: "networkidle0" });
  await click(".nose");
  await page.waitForSelector(".nose span");
  await click('[aria-label="Next slide"]');
  await text("Ready, set,");
  await click('.tools [aria-label="Search"]');
  await page.type("input[type=search]", "collar");
  await click("dialog .heart");
  await click("dialog .picture");
  await button("Add to bag");
  await text("Subtotal");
  await click('[aria-label="Increase quantity"]');
  await text("₹1,598");
  await button("Checkout");
  const details = {
    name: "Test Shopper",
    phone: "9000000000",
    email: "qa@example.org",
    address: "Example street",
    city: "Mumbai",
    state: "Maharashtra",
    pin: "400001",
  };
  for (const [name, value] of Object.entries(details))
    await page.type("input[name=" + name + "]", value);
  await button("Place order");
  await text("Order placed");
  const code = await page.evaluate(
    () => document.querySelector("dialog").innerText.match(/BP-[A-F0-9]+/)[0],
  );
  await page.reload({ waitUntil: "networkidle0" });
  await click('[aria-label="Menu"]');
  await button("Track order");
  await page.type("input[name=email]", details.email);
  await button("Look up order");
  await text(code);
  await click('[aria-label="Close"]');
  await button("The sock thief");
  await button("See the fix");
  await page.waitForSelector("dialog .stack img");
  assert.equal(
    await page.$eval("dialog h2", (el) => el.innerText),
    "Mint Twist Tug",
  );
  console.log(
    "Mobile shop, saved gear, quantity, free shipping, checkout, lookup and recommendations passed.",
  );
  await page.goto(base + "/admin", { waitUntil: "networkidle0" });
  await page.type("input[name=name]", "qa");
  await page.type("input[name=password]", password);
  await button("Sign in");
  await text(code);
  await click(".record");
  await button("Mark as packed");
  await text("Packed");
  await button("Products");
  await click(".record");
  await page.type("fieldset input", " draft");
  await page.reload({ waitUntil: "networkidle0" });
  await button("Products");
  await click(".record");
  await text("Recovered local draft.");
  await button("Save product");
  await page.waitForSelector("dialog", { hidden: true });
  await text("Blue Hour Collar draft");
  await page.setViewport({ width: 1280, height: 800 });
  await button("Sign out");
  await text("Staff login");
  await page.goto(base, { waitUntil: "networkidle0" });
  await text("Blue Hour Collar draft");
  await page.goto(base + "/?product=bags", { waitUntil: "networkidle0" });
  await page.waitForSelector("dialog h2");
  assert.match(
    await page.$eval("dialog h2", (el) => el.innerText),
    /Poop Bags/,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Admin login, packing, draft recovery, catalogue update and logout passed.",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const ended = once(server, "exit");
    server.kill();
    await ended;
  }
  rmSync(process.env.DATA_DIR, { recursive: true, force: true });
}
