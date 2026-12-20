// Defaults for every page. Pages translated into every language paginate over site.locales with
// `locale` as the alias; the rest are English. `t` is the page's strings (English while a
// locale is missing); `v` holds the placeholder values for the fmt filter.
import site from "./_data/site.js";

export default {
  layout: "base.njk",
  placement: "page",
  locale: site.locales[0],
  eleventyComputed: {
    t: (d) => d.i18n[d.locale.code] || d.i18n.en,
    v: (d) => ({
      p: d.locale.prefix,
      version: d.site.version,
      minMacOS: d.site.minMacOS,
      minIOS: d.site.minIOS,
      author: d.site.author,
      email: d.site.supportEmail,
    }),
  },
};
