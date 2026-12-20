// Release history for /changelog/ and feed.xml, read from the Sparkle feed (appcast.xml).
import { readFileSync } from "node:fs";

const xml = readFileSync(new URL("../../appcast.xml", import.meta.url), "utf8").replace(/<!--[\s\S]*?-->/g, "");

// Since 0.1.4 each item's notes hold every version's, newest first, for Sparkle's update window
// (scripts/combine-release-notes.py in the app repo): a <style>, then "<h3>version</h3>" and its
// notes, then hidden <span data-sparkle-version> markers and the older versions. Keep only the
// item's own version, so the changelog and feed show each version's notes once. Older items are
// plain notes.
function ownNotes(html) {
  if (!/<h3>/.test(html)) return html.trim();
  const own = html.replace(/<style>[\s\S]*?<\/style>/g, "").split(/<h3>[^<]*<\/h3>/)[1] || "";
  return own.split(/<span data-sparkle-version=/)[0].trim();
}

export default [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
  const get = (re) => (item.match(re) || [])[1];
  return {
    version: get(/<sparkle:shortVersionString>([^<]+)</),
    date: new Date(get(/<pubDate>([^<]+)</)).toISOString(),
    notes: ownNotes(get(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/) || ""),
  };
});
