// Checks the built site in _site/ before it's deployed (run by `npm run check` and the Pages workflow).
// Fails on: missing required URLs, a changed appcast.xml, duplicate or missing titles/descriptions,
// bad canonicals, invalid JSON-LD, broken internal links and pages missing from the sitemap.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const out = join(root, "_site");
const SITE = "https://wakemint.app";
const errors = [];
const err = (m) => errors.push(m);

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = walk(out);
const pages = files.filter((f) => f.endsWith(".html"));
const urlOf = (f) => "/" + relative(out, f).replace(/index\.html$/, "").replace(/\\/g, "/");

// 1. URLs other systems depend on (App Store Connect, Paddle, the app's Help link) and required files.
for (const u of ["/", "/support/", "/privacy/", "/terms/", "/refunds/", "/faq/", "/changelog/"]) {
  if (!existsSync(join(out, u, "index.html"))) err(`required URL missing: ${u}`);
}
for (const f of ["CNAME", "appcast.xml", "robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt", "feed.xml", "404.html", "assets/og.png", "assets/icon.png", "assets/favicon.png"]) {
  if (!existsSync(join(out, f))) err(`missing file: ${f}`);
}
if (existsSync(join(out, "appcast.xml")) && !readFileSync(join(root, "appcast.xml")).equals(readFileSync(join(out, "appcast.xml")))) err("appcast.xml differs from the source (Sparkle feed must be served unchanged)");

// 2. Per-page checks.
const titles = new Map(), descs = new Map();
for (const f of pages) {
  const html = readFileSync(f, "utf8");
  const url = urlOf(f);
  const noindex = /<meta name="robots" content="noindex">/.test(html);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!title) err(`${url}: no <title>`);
  if (!desc) err(`${url}: no meta description`);
  if (!noindex) {
    if (titles.has(title)) err(`${url}: duplicate title with ${titles.get(title)}: ${title}`); else titles.set(title, url);
    if (descs.has(desc)) err(`${url}: duplicate description with ${descs.get(desc)}`); else descs.set(desc, url);
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    if (canonical !== SITE + url) err(`${url}: canonical is ${canonical}`);
  }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) err(`${url}: should have exactly one <h1>`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { err(`${url}: JSON-LD doesn't parse: ${e.message}`); }
  }
  // Internal links must resolve to a built file (/download also has a static fallback).
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const link = m[1];
    if (link === "/download" || link.startsWith("/_e/")) continue;
    const target = link.endsWith("/") ? join(out, link, "index.html") : join(out, link);
    if (!existsSync(target)) err(`${url}: broken link ${link}`);
  }
}

// 3. Sitemap lists every indexable page.
const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
if (!sitemap.startsWith("<?xml")) err("sitemap.xml must start with the XML declaration");
const inSitemap = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
for (const f of pages) {
  const html = readFileSync(f, "utf8");
  if (/content="noindex"/.test(html)) continue;
  if (!inSitemap.has(SITE + urlOf(f))) err(`not in sitemap: ${urlOf(f)}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} problem(s) in ${pages.length} pages`);
  process.exit(1);
}
console.log(`OK: ${pages.length} pages, ${inSitemap.size} in sitemap, ${titles.size} unique titles`);
