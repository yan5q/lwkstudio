/**
 * Link previews: real screenshots of the live pages, 1200 x 630, into public/og.
 * Run after a visible change of the site: node scripts/og.mjs [https://lwkstudio.com]
 * Needs Playwright with Chromium. Networks keep an old picture by its address: when a preview
 * must change right away, give the file a new name.
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");

const base = (process.argv[2] ?? "https://lwkstudio.com").replace(/\/$/, "");
const pages = [
  "/", "/services", "/projects", "/about", "/contact", "/blog", "/obory", "/ukazky", "/audit-webu", "/kalkulacka",
  "/sluzby/weby", "/sluzby/mobilni-aplikace", "/sluzby/interni-systemy", "/sluzby/pece-o-web",
  ...["autoservisy", "doprava-a-kuryri", "e-shopy", "fitness-a-studia", "gastro", "ordinace", "prezentacni-weby", "realitni-makleri", "remeslnici", "salony-krasy", "ubytovani", "vinoteky"].map((s) => `/obory/${s}`),
  "/en", "/en/services", "/en/projects", "/en/about", "/en/contact", "/en/blog",
];
const file = (p) => (p === "/" ? "home" : p.slice(1).replaceAll("/", "-"));

mkdirSync("public/og", { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: "light", locale: "cs-CZ" });
// answer the cookie bar, so it is not in the picture and nothing is measured
await context.addCookies([{ name: "cookie_consent", value: "a0m0", url: base }]);
const queue = [...pages];
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let p; (p = queue.shift()); ) {
      const page = await context.newPage();
      await page.goto(base + p, { waitUntil: "load" });
      await page.waitForTimeout(3500); // fonts, images and the entrance animation
      await page.screenshot({ path: `public/og/${file(p)}.jpg`, type: "jpeg", quality: 86 });
      await page.close();
    }
  }),
);
await browser.close();
