// Wakemint website. Source in src/, output in _site/ (deployed to GitHub Pages by .github/workflows/pages.yml).
// Files served as they are: assets/, appcast.xml (Sparkle update feed, updated with each release of the
// direct-download Mac build, see wakemint/scripts/build-direct.sh), CNAME, and static/ (copied to the site root).
import site from "./src/_data/site.js";

const strip = (html) => String(html).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

// Structured data for a page, as one JSON-LD @graph. `schema` lists the extra parts a page wants:
// "app" (SoftwareApplication), "home" (WebSite + Organization). FAQPage comes from `faqItems`
// ([question, answer] pairs) with "faq", BreadcrumbList from `crumbs`.
function jsonld({ title, description, url, schema = [], faq, crumbs, updated }) {
  const abs = (u) => (u.startsWith("http") ? u : site.url + u);
  const org = { "@type": "Organization", "@id": `${site.url}/#org`, name: "Wakemint", url: `${site.url}/`, logo: `${site.url}/assets/icon.png`, email: site.supportEmail, founder: { "@type": "Person", name: site.author } };
  const app = {
    "@type": "SoftwareApplication",
    "@id": `${site.url}/#app`,
    name: "Wakemint",
    description: site.oneLiner,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "Sales analytics",
    operatingSystem: `macOS ${site.minMacOS} or later, iOS ${site.minIOS} or later`,
    softwareVersion: site.version,
    url: `${site.url}/`,
    downloadUrl: `${site.url}/download`,
    image: `${site.url}/assets/icon.png`,
    featureList: site.features,
    offers: [{ "@type": "Offer", name: "Free download", price: "0", priceCurrency: "USD" }],
    publisher: { "@id": `${site.url}/#org` },
  };
  const graph = [];
  const pageNode = {
    "@type": faq && schema.includes("faq") ? "FAQPage" : "WebPage",
    "@id": `${abs(url)}#page`,
    url: abs(url),
    name: title,
    description,
    inLanguage: "en",
    isPartOf: { "@id": `${site.url}/#website` },
    ...(updated ? { dateModified: new Date(updated).toISOString().slice(0, 10) } : {}),
    ...(schema.includes("app") || schema.includes("home") ? { about: { "@id": `${site.url}/#app` } } : {}),
  };
  if (faq && schema.includes("faq")) {
    pageNode.mainEntity = faq.map(([q, a]) => ({ "@type": "Question", name: strip(q), acceptedAnswer: { "@type": "Answer", text: strip(a) } }));
  }
  graph.push(pageNode);
  graph.push({ "@type": "WebSite", "@id": `${site.url}/#website`, url: `${site.url}/`, name: "Wakemint", publisher: { "@id": `${site.url}/#org` }, inLanguage: "en" });
  if (schema.includes("home") || schema.includes("app")) graph.push(org, app);
  if (crumbs && crumbs.length) {
    const items = [{ name: "Home", url: "/" }, ...crumbs.map((c) => ({ name: c.name, url: c.url || url }))];
    graph.push({ "@type": "BreadcrumbList", itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.url) })) });
  }
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}

export default function (cfg) {
  cfg.addPassthroughCopy("assets");
  cfg.addPassthroughCopy("appcast.xml");
  cfg.addPassthroughCopy("CNAME");
  cfg.addPassthroughCopy({ static: "/" });

  cfg.addFilter("localDate", (date, hreflang = "en") =>
    new Intl.DateTimeFormat(hreflang, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(date)));
  // "{version}" style placeholders in translated strings, filled from the page's `v`.
  cfg.addFilter("fmt", (text, vars = {}) => String(text).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)));
  // Every page sharing a pageKey is a translation of the same page: for hreflang and the switcher.
  cfg.addFilter("translations", function (pages, key) {
    if (!key) return [];
    const order = site.locales.map((l) => l.code);
    return pages
      .filter((p) => p.data.pageKey === key && p.data.locale)
      .map((p) => ({ url: p.url, hreflang: p.data.locale.hreflang, code: p.data.locale.code, name: p.data.locale.name }))
      .sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));
  });
  cfg.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));
  cfg.addFilter("rfc822", (date) => new Date(date).toUTCString());
  cfg.addFilter("absolute", (url) => (url.startsWith("http") ? url : site.url + url));
  cfg.addFilter("xmlEscape", (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  cfg.addFilter("plainText", (html) => String(html).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim());
  cfg.addFilter("jsonld", jsonld);

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "11ty.js"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
