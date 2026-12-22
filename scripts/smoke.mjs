import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const CHROME = "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe";
const BASE = process.env.PREVIEW_BASE || "http://localhost:3000";
const OUT = "previews";
mkdirSync(OUT, { recursive: true });

const results = [];
function pass(name, detail = "") {
  results.push({ name, ok: true, detail });
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
}
function fail(name, error) {
  results.push({ name, ok: false, detail: String(error) });
  console.log(`FAIL  ${name} — ${String(error).split("\n")[0]}`);
}

async function step(name, fn) {
  try {
    const detail = await fn();
    pass(name, typeof detail === "string" ? detail : "");
  } catch (error) {
    fail(name, error);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function visibleText(page, text) {
  return page.getByText(text, { exact: false }).first().isVisible().catch(() => false);
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (error) => consoleErrors.push(String(error)));

/* ------------------------------ HOME ------------------------------ */
await step("Home loads with hero, trust strip and all sections", async () => {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  assert((await page.locator("h1").first().innerText()).includes("The art of giving"), "Hero heading missing");
  assert(await page.getByRole("heading", { name: /Find their kind of/i }).isVisible(), "Bento heading missing");
  assert(await page.getByRole("heading", { name: /Loved on sight/i }).isVisible(), "Products heading missing");
  assert(await page.getByRole("heading", { name: /Questions/i }).first().isVisible(), "FAQ heading missing");
  assert(await page.getByRole("contentinfo").isVisible(), "Footer missing");
  assert(await visibleText(page, "Port Harcourt delivery from ₦3,500"), "Announcement bar missing");
  const heroLoaded = await page.evaluate(() => {
    const heroImages = [...document.querySelectorAll("img")].filter((img) => /hero-main|hero-gift/.test(img.getAttribute("src") || ""));
    return heroImages.length >= 2 && heroImages.every((img) => img.complete && img.naturalWidth > 0);
  });
  assert(heroLoaded, "Priority hero images did not load");
  return "heading, sections, footer and hero images verified";
});

/* ------------------------------ MEGA MENU ------------------------------ */
await step("Gifts mega menu opens on hover and links to the shop", async () => {
  await page.getByRole("button", { name: "Gifts", exact: true }).hover();
  await page.getByText("Shop by category").waitFor({ state: "visible", timeout: 4000 });
  assert(await visibleText(page, "Build your own box"), "Mega menu builder link missing");
  await page.getByRole("link", { name: /For Her/i }).first().click();
  await page.waitForURL(/\/shop\?recipient=For\+Her/);
  return "hover opened the mega menu and navigated to /shop?recipient=For+Her";
});

/* ------------------------------ SHOP ------------------------------ */
await step("Shop filters, search, reset and URL sync work", async () => {
  await page.goto(`${BASE}/shop`, { waitUntil: "networkidle" });
  assert(await visibleText(page, "Showing 12 of 12 gifts"), "Initial count wrong");
  await page.locator("aside").getByRole("button", { name: /^Hampers/ }).click();
  await page.waitForURL(/category=hampers/);
  assert(await visibleText(page, "Showing 2 of 12 gifts"), "Hampers filter count wrong");
  await page.getByRole("button", { name: "Clear all", exact: true }).click();
  assert(await visibleText(page, "Showing 12 of 12 gifts"), "Clear all did not reset");
  await page.getByPlaceholder("Search gifts, occasions, little luxuries…").fill("Boardroom");
  assert(await visibleText(page, "Showing 1 of 12 gifts"), "Search for Boardroom should show 1 result");
  await page.getByRole("button", { name: "Clear search" }).click();
  assert(await visibleText(page, "Showing 12 of 12 gifts"), "Clear search did not reset");
  return "category, search and reset verified";
});

/* ------------------------------ GIFT CALCULATOR ------------------------------ */
await step("Homepage Ask Jové calculator updates live", async () => {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const calc = page.locator("#gift-calculator");
  await calc.scrollIntoViewIfNeeded();
  assert(await calc.getByRole("heading", { name: /What would your gift list cost/i }).isVisible(), "Calculator heading missing");
  let text = await calc.innerText();
  assert(text.includes("₦156,000"), `Initial estimate should be ₦156,000, got: ${text.slice(0, 200)}`);
  await calc.getByLabel("Number of gift boxes").fill("5");
  text = await calc.innerText();
  assert(text.includes("₦260,000"), "Changing the number of boxes did not update the budget");
  await calc.getByLabel("Box type").selectOption("grand");
  text = await calc.innerText();
  assert(text.includes("₦352,500"), "Choosing Grand should price 5 × ₦70,500 = ₦352,500");
  const priceInput = calc.getByRole("textbox", { name: "Price per box" });
  await priceInput.click();
  await priceInput.fill("80000");
  text = await calc.innerText();
  assert(text.includes("₦400,000"), "Editing the price should update the budget to ₦400,000");
  await calc.getByRole("button", { name: "USD", exact: true }).click();
  text = await calc.innerText();
  assert(text.includes("$260"), "USD toggle should convert 5 × $52 to $260");
  await calc.getByRole("button", { name: "NGN", exact: true }).click();
  text = await calc.innerText();
  assert(text.includes("₦400,000"), "Switching back to NGN should restore ₦400,000");
  return "count, tier, price and currency toggle all recalculate live";
});

/* ------------------------------ CART ------------------------------ */
await step("Quick-add opens the bag drawer and persists the item", async () => {
  await page.goto(`${BASE}/shop`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Add The Signature Edit to bag" }).click();
  const drawer = page.getByRole("dialog", { name: "Your bag" });
  await drawer.waitFor({ state: "visible" });
  assert(await drawer.getByText("The Signature Edit").first().isVisible(), "Added product missing in drawer");
  await page.keyboard.press("Escape");
  await drawer.waitFor({ state: "hidden" });
  assert(await page.locator('button[aria-label="Open bag (1)"]:visible').count(), "Header bag count did not update");
  return "drawer opened, item listed and bag count is 1";
});

/* ------------------------------ PRODUCT ------------------------------ */
await step("Product personalisation updates price and adds to bag", async () => {
  await page.goto(`${BASE}/gifts/the-signature-edit`, { waitUntil: "networkidle" });
  assert((await page.locator("h1").innerText()).includes("The Signature Edit"), "Product heading missing");
  await page.getByPlaceholder(/Happy birthday, Ada/).fill("Happy birthday, Ada! Enjoy every bit of it.");
  await page.getByRole("switch", { name: /Add a name or initials/ }).click();
  await page.getByPlaceholder(/Adaeze O\. or A\.O\./).fill("Adaeze O.");
  const addButton = page.getByRole("button", { name: /Add to bag · ₦67,500/ });
  assert(await addButton.isVisible(), "Personalised price did not update to ₦67,500");
  await addButton.click();
  const drawer = page.getByRole("dialog", { name: "Your bag" });
  await drawer.waitFor({ state: "visible" });
  assert(await drawer.getByText(/Name on card: Adaeze O\./).first().isVisible(), "Personalisation meta missing in bag");
  await page.screenshot({ path: join(OUT, "smoke-cart-drawer.png") });
  await page.keyboard.press("Escape");
  return "note, name-on-card fee and bag meta verified";
});

await step("Wishlist saves a gift and appears on /wishlist", async () => {
  await page.goto(`${BASE}/gifts/the-signature-edit`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Save to wishlist" }).click();
  await page.getByRole("link", { name: /Saved gifts \(1\)/ }).click();
  await page.waitForURL(/\/wishlist/);
  assert(await page.getByRole("heading", { name: "The Signature Edit" }).isVisible(), "Saved product missing on wishlist");
  return "saved gift appears on /wishlist";
});

await step("Review form publishes a live review on the product page", async () => {
  await page.goto(`${BASE}/gifts/the-signature-edit`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Write a review" }).click();
  const modal = page.getByRole("dialog", { name: "Write a review" });
  await modal.waitFor({ state: "visible" });
  await modal.getByPlaceholder("e.g. Ada O.").fill("Test Reviewer");
  await modal.getByPlaceholder("e.g. GRA, Port Harcourt").fill("Port Harcourt");
  await modal.getByPlaceholder("Sum it up in a few words").fill("Arrived beautifully");
  await modal.getByPlaceholder(/What did you love/).fill("The box looked incredible and delivery was right on time.");
  await modal.getByRole("button", { name: "Publish my review" }).click();
  await modal.getByRole("heading", { name: /Thank you/i }).waitFor({ state: "visible" });
  assert(await modal.getByText(/it's live/i).isVisible(), "Review success state missing");
  await modal.getByRole("link", { name: /View it on/ }).click();
  await page.waitForURL(/\/gifts\/the-signature-edit#reviews/);
  assert(await page.getByRole("heading", { name: "Arrived beautifully" }).first().isVisible(), "Published review not visible");
  return "review published and displayed on product page";
});

/* ------------------------------ BUILD A BOX ------------------------------ */
await step("Build a Box constructs a ₦35,000 Petite box", async () => {
  await page.goto(`${BASE}/build-a-box`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /The Petite/ }).first().click();
  await page.getByRole("button", { name: "Choose gifts" }).click();
  for (const gift of ["Brass-trimmed Pen", "Vanilla Shortbread", "Silk Sleep Mask"]) {
    await page.getByRole("button", { name: new RegExp(gift) }).click();
  }
  assert(await visibleText(page, "The Petite is complete"), "Box did not register as complete");
  const bagButton = page.getByRole("button", { name: /Add box to bag · ₦35,000/ }).first();
  assert(await bagButton.isVisible(), "Builder total is not ₦35,000");
  await page.screenshot({ path: join(OUT, "smoke-builder.png") });
  await bagButton.click();
  const drawer = page.getByRole("dialog", { name: "Your bag" });
  await drawer.waitFor({ state: "visible" });
  assert(await drawer.getByText("Custom The Petite").first().isVisible(), "Custom box missing in drawer");
  return "built Petite box with 3 picks for ₦35,000 and added it to bag";
});

await step("Custom gift request opens WhatsApp with the brief for a quote", async () => {
  await page.keyboard.press("Escape");
  const drawer = page.getByRole("dialog", { name: "Your bag" });
  await drawer.waitFor({ state: "hidden" });
  await page.getByRole("tab", { name: "Request a custom gift" }).click();
  assert(await visibleText(page, "Tell us what you have in mind."), "Custom request panel did not open");
  await page.getByPlaceholder("e.g. Chidi Okonkwo").fill("Ada Okafor");
  await page.getByPlaceholder(/Client appreciation, wedding/).fill("Client appreciation");
  await page.getByPlaceholder(/Describe the items/).fill("I'd like 20 boxes with a branded mug, local chocolate, a candle and a handwritten note for each client.");
  await page.evaluate(() => {
    window.__openedUrl = "";
    window.open = (url) => {
      window.__openedUrl = String(url || "");
      return null;
    };
  });
  await page.getByRole("button", { name: /Send request to WhatsApp for a quote/ }).click();
  const opened = await page.evaluate(() => window.__openedUrl || "");
  assert(opened.startsWith("https://wa.me/"), `Expected a WhatsApp link, got: ${opened}`);
  const decoded = decodeURIComponent(opened);
  assert(decoded.includes("custom gift quote") && decoded.includes("Number of boxes: 20") && decoded.includes("branded mug"), "WhatsApp message is missing the custom brief");
  assert(!opened.includes("checkout"), "Custom request should not go to checkout");
  return "custom brief opens WhatsApp with details for a manual quote";
});

/* ------------------------------ CHECKOUT ------------------------------ */
let orderReference = "";
await step("Checkout creates an order request and confirmation page", async () => {
  await page.locator('button[aria-label^="Open bag"]:visible').click();
  const drawer = page.getByRole("dialog", { name: "Your bag" });
  await drawer.waitFor({ state: "visible" });
  await drawer.getByRole("link", { name: "Checkout" }).click();
  await page.waitForURL(/\/checkout/);
  assert(await visibleText(page, "Custom The Petite"), "Checkout summary missing custom box");

  await page.getByPlaceholder("e.g. Adaeze Okonkwo").fill("Test Gifter");
  await page.getByPlaceholder("you@example.com").fill("test@example.com");
  const phones = page.getByPlaceholder("+234 800 000 0000");
  await phones.nth(0).fill("08031234567");
  await phones.nth(1).fill("08039876543");
  await page.getByPlaceholder("e.g. Ngozi Kalio").fill("Test Recipient");
  await page.getByPlaceholder(/e\.g\. GRA Phase 2/).fill("GRA Phase 2, Port Harcourt");
  await page.getByPlaceholder(/House \/ flat number/).fill("12 Test Close, GRA Phase 2");
  await page.getByPlaceholder(/Opposite Ecobank/).fill("Near the roundabout");
  await page.getByPlaceholder(/Happy birthday, Ngozi/).fill("Happy birthday from your test!");

  await page.screenshot({ path: join(OUT, "smoke-checkout.png"), fullPage: true });
  await page.getByRole("button", { name: "Place gift request", exact: true }).click();
  await page.waitForURL(/\/order\/JVA-\d{6}-[A-Z0-9]{4}/, { timeout: 15000 });
  orderReference = page.url().split("/order/")[1];
  assert(await visibleText(page, "Gift request received"), "Confirmation hero missing");
  assert(await visibleText(page, "Your gift is in good hands"), "Confirmation heading missing");
  assert(await visibleText(page, orderReference), "Reference not displayed");
  assert(await visibleText(page, "Custom The Petite"), "Order item missing");
  // Bag: Signature Edit ₦65,000 + personalised Signature Edit ₦67,500 + Custom Petite ₦35,000 = ₦167,500 subtotal.
  // Delivery is paid by the customer: + ₦3,500 Port Harcourt Metro = ₦171,000 total.
  assert(await visibleText(page, "₦167,500"), "Order subtotal (₦167,500) missing");
  assert(await visibleText(page, "₦171,000"), "Order total (₦171,000 including paid PH delivery) missing");
  assert(await visibleText(page, "Bank transfer"), "Payment next step missing");
  await page.screenshot({ path: join(OUT, "smoke-order.png"), fullPage: true });
  assert((await page.locator('button[aria-label="Open bag (0)"]:visible').count()) > 0, "Bag was not cleared after checkout");
  return `order ${orderReference} confirmed with ₦171,000 total (including ₦3,500 delivery)`;
});

/* ------------------------------ CORPORATE ------------------------------ */
await step("Corporate brief submits and returns a reference", async () => {
  await page.goto(`${BASE}/corporate`, { waitUntil: "networkidle" });
  await page.getByPlaceholder("e.g. Rivergate Energy").fill("TestCo Ltd");
  await page.getByPlaceholder("e.g. Chinedu Eze").fill("Test Manager");
  await page.getByPlaceholder("you@company.com").fill("corp@example.com");
  await page.getByPlaceholder(/Who are the gifts for/).fill("We need 25 client gifts delivered in Port Harcourt before 20 December with our logo on the sleeves.");
  await page.getByRole("button", { name: "Request my proposal" }).click();
  await page.getByText("Brief received").waitFor({ state: "visible" });
  const ref = await page.getByText(/Reference: JVA-C-/).innerText();
  assert(/JVA-C-\d{6}-/.test(ref), "Corporate reference missing");
  return ref;
});

/* ------------------------------ CONTACT ------------------------------ */
await step("Contact form submits and returns a reference", async () => {
  await page.goto(`${BASE}/contact`, { waitUntil: "networkidle" });
  await page.getByPlaceholder("e.g. Adaeze Okonkwo").fill("Test Sender");
  await page.getByPlaceholder("you@example.com").fill("sender@example.com");
  await page.getByPlaceholder(/Tell us who the gift is for/).fill("I'd love help choosing a birthday gift for my sister under ₦70,000.");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("Message received").waitFor({ state: "visible" });
  const ref = await page.getByText(/Reference: JVA-G-/).innerText();
  assert(/JVA-G-\d{6}-/.test(ref), "Contact reference missing");
  return ref;
});

/* ------------------------------ NEWSLETTER ------------------------------ */
await step("Footer newsletter signup succeeds", async () => {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const footer = page.getByRole("contentinfo");
  await footer.getByLabel("Email address").fill("newsletter@example.com");
  await footer.getByRole("button", { name: "Subscribe" }).click();
  await footer.getByText(/You're on the list/).waitFor({ state: "visible" });
  return "subscriber saved";
});

/* ------------------------------ FAQ ------------------------------ */
await step("FAQ search and topic filter work", async () => {
  await page.goto(`${BASE}/faq`, { waitUntil: "networkidle" });
  assert(await visibleText(page, "Showing 31 answers"), "Initial FAQ count wrong");
  await page.getByLabel("Search frequently asked questions").fill("same-day");
  assert(!(await visibleText(page, "Showing 31 answers")), "FAQ search did not filter");
  await page.getByRole("button", { name: "Clear search & filters" }).click();
  assert(await visibleText(page, "Showing 31 answers"), "FAQ reset failed");
  await page.locator("aside").getByRole("button", { name: /^Returns & Care/ }).click();
  assert(await visibleText(page, "Showing 5 answers in Returns & Care"), "Topic filter count wrong");
  await page.getByRole("button", { name: /What is your returns and exchange policy/ }).click();
  assert(await visibleText(page, "we can't accept returns on food"), "Returns answer did not open");
  return "search, reset, topic filter and accordion verified";
});

/* ------------------------------ ADMIN ------------------------------ */
await step("Admin: login, manage an order, preview emails and edit the catalogue", async () => {
  await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
  assert(page.url().includes("/admin/login"), "Admin area should redirect to sign in when signed out");
  await page.getByLabel("Email address").fill("admin@joveatelier.com");
  await page.getByLabel("Password").fill("JoveAdmin#2026");
  await page.getByRole("button", { name: "Sign in to admin" }).click();
  await page.waitForURL(/\/admin$/, { timeout: 15000 });
  assert(await visibleText(page, "Gift requests"), "Admin overview did not load");

  // Orders: update status and queue a customer email
  await page.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle" });
  const orderRow = page.locator("tbody tr", { hasText: orderReference }).first();
  assert(await orderRow.isVisible(), "Admin orders table is missing the new order");
  await orderRow.getByRole("button", { name: "Manage" }).click();
  const orderModal = page.getByRole("dialog", { name: `Order ${orderReference}` });
  await orderModal.waitFor({ state: "visible" });
  await orderModal.getByRole("combobox", { name: "Order status" }).click();
  await page.getByRole("option", { name: /Confirmed/ }).click();
  await orderModal.getByPlaceholder(/Your gift is with our rider/).fill("Payment received — your gift is confirmed.");
  await orderModal.getByRole("button", { name: "Save changes" }).click();
  await orderModal.getByText(/saved\./).waitFor({ state: "visible", timeout: 10000 });
  assert(await orderModal.getByText(/waiting in the outbox/).isVisible(), "Status email was not queued to the outbox");
  await page.screenshot({ path: join(OUT, "smoke-admin-order.png") });

  // Emails: outbox + test email + preview
  await page.goto(`${BASE}/admin/emails`, { waitUntil: "networkidle" });
  assert(await visibleText(page, "Email outbox"), "Email outbox did not load");
  const emailsText = await page.locator("main").innerText();
  assert(emailsText.includes(orderReference), "Order confirmation email is missing from the outbox");
  assert(emailsText.includes("Atelier List"), "Newsletter welcome email is missing from the outbox");
  await page.getByRole("button", { name: "Send test", exact: true }).click();
  await page.getByText(/Saved to the outbox|Test sent/).first().waitFor({ state: "visible", timeout: 10000 });
  const preview = page.getByRole("dialog", { name: "Email preview" });
  await preview.waitFor({ state: "visible" });
  assert((await preview.locator("iframe").count()) === 1, "Email preview iframe missing");
  await page.screenshot({ path: join(OUT, "smoke-admin-email-preview.png") });
  await preview.getByRole("button", { name: "Close", exact: true }).click();

  // Products: edit price, verify storefront, then check other admin pages
  await page.goto(`${BASE}/admin/products`, { waitUntil: "networkidle" });
  assert(await visibleText(page, "The gift collection"), "Products manager did not load");
  const productRow = page.locator("tbody tr", { hasText: "Amber & Fig Candle" }).first();
  await productRow.getByRole("button", { name: "Edit" }).click();
  const productModal = page.getByRole("dialog", { name: /Edit Amber & Fig Candle/ });
  await productModal.waitFor({ state: "visible" });
  await productModal.getByLabel(/Price \(₦\)/).fill("25000");
  await page.screenshot({ path: join(OUT, "smoke-admin-product-editor.png") });
  await productModal.getByRole("button", { name: "Save changes" }).click();
  await page.getByText(/saved — it's live on the storefront/).waitFor({ state: "visible", timeout: 10000 });
  const storefront = await context.newPage();
  await storefront.goto(`${BASE}/gifts/amber-fig-candle`, { waitUntil: "networkidle" });
  assert(await storefront.getByText("₦25,000").first().isVisible(), "Admin price change did not reach the storefront");
  await storefront.close();

  await page.goto(`${BASE}/admin/inquiries`, { waitUntil: "networkidle" });
  assert(await visibleText(page, "TestCo Ltd"), "Corporate inquiry missing in admin inbox");
  await page.goto(`${BASE}/admin/reviews`, { waitUntil: "networkidle" });
  assert(await visibleText(page, "Test Reviewer"), "Customer review missing in admin reviews");
  await page.goto(`${BASE}/admin/customers`, { waitUntil: "networkidle" });
  assert(await visibleText(page, "Test Gifter"), "Buyer missing in admin customers");
  await page.goto(`${BASE}/admin/settings`, { waitUntil: "networkidle" });
  assert(await visibleText(page, "Studio settings"), "Settings page did not load");
  await page.screenshot({ path: join(OUT, "smoke-admin-settings.png") });

  await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
  await page.screenshot({ path: join(OUT, "smoke-admin-overview.png"), fullPage: true });
  return "signed in, confirmed order + queued email, tested email preview, edited catalogue price and checked admin pages";
});

/* ------------------------------ API VALIDATION ------------------------------ */
await step("API validation rejects bad payloads", async () => {
  const badReview = await context.request.post(`${BASE}/api/reviews`, { data: { productId: "the-signature-edit", author: "A", rating: 9, title: "", body: "short" } });
  assert(badReview.status() === 400, `Expected 400 for bad review, got ${badReview.status()}`);
  const badEmail = await context.request.post(`${BASE}/api/newsletter`, { data: { email: "not-an-email" } });
  assert(badEmail.status() === 400, `Expected 400 for bad email, got ${badEmail.status()}`);
  return "reviews and newsletter validate input";
});

/* ------------------------------ MOBILE ------------------------------ */
await step("Mobile: menu, navigation, bag and no horizontal overflow", async () => {
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const m = await mobile.newPage();
  const mErrors = [];
  m.on("pageerror", (error) => mErrors.push(String(error)));
  await m.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const metrics = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  assert(metrics.sw <= metrics.iw, `Home overflows horizontally: ${JSON.stringify(metrics)}`);
  await m.getByRole("button", { name: "Open menu" }).click();
  const menu = m.getByRole("dialog", { name: "Menu" });
  await menu.waitFor({ state: "visible" });
  await menu.getByRole("link", { name: "Corporate", exact: true }).click();
  await m.waitForURL(/\/corporate/);
  await menu.waitFor({ state: "hidden" });
  assert(await m.locator('nav[aria-label="Quick navigation"]').isVisible(), "Mobile bottom nav missing");
  await m.goto(`${BASE}/gifts/the-signature-edit`, { waitUntil: "networkidle" });
  const productMetrics = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  assert(productMetrics.sw <= productMetrics.iw, `Product overflows horizontally: ${JSON.stringify(productMetrics)}`);
  assert(await m.getByRole("button", { name: /Add to bag · ₦65,000/ }).isVisible(), "Mobile add-to-bag button missing");
  assert(mErrors.length === 0, `Mobile page errors: ${mErrors.join("; ")}`);
  await mobile.close();
  return "390px viewport clean on home and product";
});

/* ------------------------------ CONSOLE ------------------------------ */
await step("No browser console errors during the run", async () => {
  const real = consoleErrors.filter((message) => !/favicon|Download the React DevTools/i.test(message));
  assert(real.length === 0, `Console errors: ${real.slice(0, 4).join(" | ")}`);
  return "console clean";
});

await context.close();
await browser.close();

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed${orderReference ? ` · order ${orderReference}` : ""}`);
if (failed.length) {
  console.log("Failures:");
  for (const item of failed) console.log(` - ${item.name}: ${item.detail}`);
  process.exitCode = 1;
}
