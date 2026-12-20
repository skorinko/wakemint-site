// Facts about Wakemint used on every page, in llms.txt and in structured data.
// Keep these in step with the app (wakemint/Config/Shared.xcconfig).
import { readFileSync } from "node:fs";

// Latest version and its date come from the Sparkle feed, so they never go stale.
const appcast = readFileSync(new URL("../../appcast.xml", import.meta.url), "utf8").replace(/<!--[\s\S]*?-->/g, "");
const latest = appcast.match(/<item>[\s\S]*?<sparkle:shortVersionString>([^<]+)<[\s\S]*?<\/item>/);
const latestDate = appcast.match(/<item>[\s\S]*?<pubDate>([^<]+)</);

// The site's languages: the app's eleven. `paddle` is Paddle checkout's locale code (Paddle has
// no Traditional Chinese, so that page opens checkout in Simplified, as Mailkin's does); `og` the
// Open Graph locale. English has no prefix; the others live under /<code>/.
const locales = [
  { code: "en", prefix: "", hreflang: "en", og: "en_US", name: "English", paddle: "en" },
  { code: "de", prefix: "/de", hreflang: "de", og: "de_DE", name: "Deutsch", paddle: "de" },
  { code: "es", prefix: "/es", hreflang: "es", og: "es_ES", name: "Español", paddle: "es" },
  { code: "fr", prefix: "/fr", hreflang: "fr", og: "fr_FR", name: "Français", paddle: "fr" },
  { code: "it", prefix: "/it", hreflang: "it", og: "it_IT", name: "Italiano", paddle: "it" },
  { code: "ja", prefix: "/ja", hreflang: "ja", og: "ja_JP", name: "日本語", paddle: "ja" },
  { code: "ko", prefix: "/ko", hreflang: "ko", og: "ko_KR", name: "한국어", paddle: "ko" },
  { code: "pt-br", prefix: "/pt-br", hreflang: "pt-BR", og: "pt_BR", name: "Português (Brasil)", paddle: "pt" },
  { code: "pt-pt", prefix: "/pt-pt", hreflang: "pt-PT", og: "pt_PT", name: "Português (Portugal)", paddle: "pt" },
  { code: "zh-hans", prefix: "/zh-hans", hreflang: "zh-Hans", og: "zh_CN", name: "简体中文", paddle: "zh-Hans" },
  { code: "zh-hant", prefix: "/zh-hant", hreflang: "zh-Hant", og: "zh_TW", name: "繁體中文", paddle: "zh-Hans" },
];

export default {
  url: "https://wakemint.app",
  locales,
  name: "Wakemint",
  oneLiner: "Wakemint shows Paddle sellers their sales as they happen and revenue at a glance, in the Mac menu bar, in widgets and on iPhone and iPad.",
  version: latest ? latest[1] : "0.1.0",
  versionDate: latestDate ? new Date(latestDate[1]).toISOString() : new Date().toISOString(),
  minMacOS: "14",
  minIOS: "17",
  features: [
    "Today's Paddle revenue in the Mac menu bar",
    "Sale alerts as they happen",
    "Revenue, MRR, subscribers, refunds and top products",
    "Home Screen, Lock Screen and desktop widgets",
    "Failed payment heads-up with the amount at risk",
    "API key stays in your Keychain, no server",
  ],
  appStoreLive: false, // set true, with appStoreUrl, once the App Store versions are live
  appStoreUrl: "",
  supportEmail: "macapps.support@icloud.com",
  author: "Dmitry Skorinko",
  build: new Date().toISOString(),
};
