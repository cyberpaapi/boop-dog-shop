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
await setAdmin("qa", password);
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
          document.querySelector(".lead .primary").getBoundingClientRect()
            .bottom <= innerHeight,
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
  assert.match(
    await page.$eval(".dogFocus img", (el) => el.currentSrc),
    /chutney-mobile.webp/,
  );
  await page.evaluate(() => window.scrollTo({ top: 250, behavior: "instant" }));
  await page.waitForFunction(
    () =>
      new DOMMatrix(
        getComputedStyle(document.querySelector(".zoomLens")).transform,
      ).a > 1.08,
  );
  assert.equal(await page.$("main .cause"), null);
  assert.ok(await page.$('.sniff + .intro img[src="/beagle-sit.webp"]'));
  assert.ok(await page.$('.sniff + .intro img[src="/pee.webp"]'));
  assert.equal(await page.$$eval(".careChapter", (nodes) => nodes.length), 4);
  assert.equal(
    await page.$$eval(".quickShop .pick", (nodes) => nodes.length),
    4,
  );
  assert.equal(await page.$eval(".logo img", (img) => img.naturalWidth), 510);
  const scrollScene = async (selector, y = 70) =>
    page.$eval(
      selector,
      (el, y) => {
        window.scrollBy({
          top: el.getBoundingClientRect().top - y,
          behavior: "instant",
        });
      },
      y,
    );
  await scrollScene(".match");
  await button("Quiet days");
  await text("Meet Ladoo");
  await button("Daily walks");
  await click(".matchSwitch [aria-label='Next dog']");
  await text("Meet Chutney");
  for (const slug of ["clinic", "spa", "cafe", "boarding"]) {
    const sel = "#visit-" + slug;
    await scrollScene(sel);
    await page.waitForFunction(
      (sel) =>
        parseFloat(
          getComputedStyle(document.querySelector(sel + " h2")).opacity,
        ) > 0.92,
      {},
      sel,
    );
    assert.ok(
      (await page.$eval(sel + " img", (im) => im.currentSrc)).endsWith(
        slug + "-mobile.webp",
      ),
    );
    const target = await page.$eval(sel + " a", (a) => [
      a.getAttribute("href"),
      a.getBoundingClientRect().right,
    ]);
    assert.equal(target[0], "/" + slug);
    assert.ok(target[1] <= 375);
  }
  await scrollScene(".firstNight");
  await button("Morning");
  await text("Who’s got the lead?");
  await scrollScene(".quickShop");
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".pick img")].every(
      (img) => img.naturalWidth,
    ),
  );
  assert.ok(
    await page.$(
      ".pick[href='/merchandise?product=bags'] img[src='/squat.webp']",
    ),
  );
  assert.ok(
    await page.$(
      ".pick[href='/merchandise?product=leash'] img[src='/pee.webp']",
    ),
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await click(".pauseMotion");
  assert.equal(
    await page.$eval(".chapterFrame", (el) => getComputedStyle(el).position),
    "relative",
  );
  await click(".openMenu");
  await page.waitForSelector("dialog a[href='/contact']");
  assert.equal(
    await page.$eval(".colourMenu [aria-current]", (el) =>
      el.getAttribute("href"),
    ),
    "/",
  );
  const hues = await page.$$eval(".colourMenu .menuButton", (els) =>
    els.map((el) => getComputedStyle(el).backgroundColor),
  );
  assert.ok(new Set(hues).size >= 8);
  assert.ok(
    await page.$eval(
      ".menuWelfare a",
      (a) => a.getBoundingClientRect().bottom <= innerHeight,
    ),
  );

  await click("dialog [aria-label=Close]");
  await click(".requestLink");
  await page.select("dialog select[name=dog]", "ladoo");
  await click("dialog [aria-label=Close]");
  await click(".dogFocus .nose");
  await page.waitForSelector(".nose span");
  const visit = async (path) => {
    await page.goto(base + path);
    await page.waitForSelector("main");
  };
  await visit("/adopt");
  await page.waitForSelector(".pup");
  await button("Low");
  await button("Surprise me");
  await text("Say hello to Ladoo");
  await button("Reset filters");
  await page.type(".dogFilters input", "Chutney");
  await click(".pupVoice");
  await text("The other is on holiday.");
  await click(".likeDog");
  await visit("/saved");
  await page.waitForSelector('a[href="/adopt/chutney"]');
  await page.waitForSelector(".comparison a[href='/adopt/chutney']");
  await visit("/how-it-works");
  await click(".welcomeHome .tinyList button");
  await visit("/how-it-works");
  await page.waitForSelector(".tinyList button[aria-pressed=true]");
  await visit("/adopt/chutney");
  await button("First hello");
  await text("Ask the carer where to meet");
  await click(".profile .primary");
  const enquiry = async (scope = "#request") => {
    for (const [name, value] of Object.entries({
      name: "Test applicant",
      email: "qa@example.org",
      city: "Mumbai",
      message: "A long walk before breakfast.",
    }))
      await page.type(scope + " [name=" + name + "]", value);
    await click(scope + " [name=consent]");
  };
  await enquiry();
  await button("Submit application");
  await page.waitForSelector("#request strong.notice");
  const reference = await page.$eval(
    "#request strong.notice",
    (el) => el.innerText,
  );
  const track = async (status) => {
    await visit("/applications");
    if (status === "Received")
      assert.equal(
        await page.$eval("input[name=id]", (el) => el.value),
        reference,
      );
    else await page.locator("input[name=id]").fill(reference);
    await page.type("input[name=email]", "qa@example.org");
    await button("Check status");
    await text("Adoption of Chutney • " + status);
  };
  await track("Received");
  await visit("/contact");
  await button("Visits");
  await text("About visits");
  await button("Send a message");
  await enquiry();
  await button("Send message");
  await text("Request saved");
  await visit("/");
  await click(".requestLink");
  await page.select("dialog select[name=dog]", "ladoo");
  await enquiry("dialog");
  await button("Submit application");
  await text("Request saved");
  for (const slug of ["clinic", "spa", "cafe", "animal-police", "boarding"]) {
    await visit("/" + slug);
    await page.waitForSelector(".pan img");
    await page.waitForSelector("#request form", { visible: true });
    assert.equal(await page.$("dialog"), null);
    await click(".thought");
    assert.notEqual(
      await page.$eval(".thought", (el) => el.innerText),
      "What’s on my mind?",
    );
    const containsNote = async (text) =>
      page.waitForFunction(
        (text) =>
          document.querySelector("#request textarea").value.includes(text),
        {},
        text,
      );
    if (slug === "spa") {
      await button("Curly");
      await button("Use in my request");
      await containsNote("curls");
    }
    if (slug === "clinic") {
      await click("#planner .tinyList button");
      await button("Add questions to request");
      await containsNote("records");
    }
    if (slug === "animal-police") {
      await button("A temporary home");
      await button("Start a foster application");
      await containsNote("temporary home");
      await page.waitForSelector(
        ".roles button:nth-child(2)[aria-pressed=true]",
      );
    }
    if (slug === "boarding") {
      await click("#planner .tinyList button");
      await visit("/boarding");
      await page.waitForSelector(
        "#planner .tinyList button[aria-pressed=true]",
      );
    }
    if (slug === "cafe") {
      await page.type("#request textarea", "Please bring water.");
      await click('[aria-label="More people"]');
      await button("Room to stretch");
      await button("Use in my request");
      await containsNote("3 people");
      await containsNote("Room to stretch");
      await containsNote("Please bring water.");
      assert.equal(
        await page.$eval("#request [name=extra]", (el) => el.value),
        "3",
      );
      await page.type("#request [name=name]", "Cafe visitor");
      await button("Plan a cafe visit");
      assert.equal(
        await page.$eval("#request [name=name]", (el) => el.value),
        "Cafe visitor",
      );
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "request",
      );
      await page.select("#request select", "Afternoon");
      await page.type("#request [name=email]", "sample@example.org");
      await page.type("#request [name=city]", "Mumbai");
      await page.type("#request [name=message]", "Two people and one dog.");
      await page.$eval(
        "#request [name=date]",
        (el) => (el.value = "2099-06-15"),
      );
      await click("#request [name=consent]");
      await button("Request availability");
      await text("Request saved");
    }
    assert.ok(
      (await page.$eval(".pan img", (el) => el.currentSrc)).endsWith(
        slug + "-mobile.webp",
      ),
    );
  }
  await button("Check your dates");
  await enquiry();
  await page.evaluate(() => {
    document.querySelector("[name=date]").value = "2099-01-10";
    document.querySelector("[name=until]").value = "2099-01-12";
  });
  await button("Request availability");
  await text("Request saved");
  console.log(
    "Motion, mobile portraits, adoption, saved dogs, tracking and boarding passed.",
  );
  await visit("/merchandise");
  await page.waitForSelector(".photo img");
  assert.match(
    await page.$eval(".photo img", (el) => el.currentSrc),
    /retro-mobile.webp/,
  );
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
    await page.type("dialog input[name=" + name + "]", value);
  await button("Place order");
  await text("Order placed");
  const code = await page.evaluate(
    () => document.querySelector("dialog").innerText.match(/BP-[A-F0-9]+/)[0],
  );
  await page.reload({ waitUntil: "networkidle0" });
  await click('[aria-label="Menu"]');
  await page.waitForSelector("dialog .colourMenu .menuButton");
  await button("Track order");
  await page.type("dialog input[name=email]", details.email);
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
  await text(reference);
  await click(".staffBrief summary");
  await text("requests in review");
  await click(".staffStages button:nth-child(2)");
  await click(".staffStages button:first-child");
  await page.select(".filters select", "Cafe");
  await click(".record");
  await text("Room to stretch");
  await click("dialog [aria-label=Close]");
  await page.select(".filters select", "Contact");
  await text("Test applicant");
  await page.select(".filters select", "Adopt");
  await page.type(".filters input", reference);
  await click(".record");
  await text("Test applicant • Mumbai");
  await page.select("dialog select[name=status]", "In review");
  await button("Update request");
  await text("In review");
  await button("Dogs");
  await click(".record");
  await page.select("dialog select[name=status]", "Hidden");
  await button("Save dog");
  await text("Hidden");
  await button("Orders");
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
  await track("In review");
  await page.goto(base + "/merchandise", { waitUntil: "networkidle0" });
  await text("Blue Hour Collar draft");
  await page.goto(base + "/?product=bags", { waitUntil: "networkidle0" });
  await page.waitForSelector("dialog h2");
  assert.match(
    await page.$eval("dialog h2", (el) => el.innerText),
    /Poop Bags/,
  );
  await visit("/merchandise?track=1");
  await page.waitForSelector("dialog [name=id]");
  await click("dialog [aria-label=Close]");
  await button("Play break");
  await click(".kitScene .primary");
  await text("Subtotal");
  await page.waitForFunction(() =>
    ["Zoomies Ball", "Mint Twist Tug"].every((s) =>
      document.querySelector("dialog").innerText.includes(s),
    ),
  );
  console.log(
    "First-night guide, filters, profile prompts, planners, contact topics, tracking link, kit and staff filters passed.",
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
