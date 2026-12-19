// Facts about Wakemint used on every page, in llms.txt and in structured data.
// Keep these in step with the app (wakemint/Config/Shared.xcconfig).
import { readFileSync } from "node:fs";

// Latest version and its date come from the Sparkle feed, so they never go stale.
const appcast = readFileSync(new URL("../../appcast.xml", import.meta.url), "utf8").replace(/<!--[\s\S]*?-->/g, "");
const latest = appcast.match(/<item>[\s\S]*?<sparkle:shortVersionString>([^<]+)<[\s\S]*?<\/item>/);
const latestDate = appcast.match(/<item>[\s\S]*?<pubDate>([^<]+)</);

export default {
  url: "https://wakemint.app",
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
