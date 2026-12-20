// Questions shown on /faq/ (all) and the home page (the first four). [question, answer HTML].
export default [
  ["What does Wakemint do?", "Wakemint shows your Paddle business at a glance: today's revenue in the Mac menu bar, a notification when a sale lands, and revenue, MRR, subscribers, refunds and top products in the app and in widgets."],
  ["Does Wakemint send my data anywhere?", "Your Paddle data doesn't. Wakemint talks to Paddle's API directly from your device with your own key, and the developer never sees your Paddle data or your key. The app sends anonymous usage statistics (which features are used, never your data), and you can turn them off in Settings. The <a href=\"/privacy/\">privacy policy</a> has the details."],
  ["What kind of Paddle API key does it need?", "A Paddle Billing API key with read permissions. Wakemint only reads; it never changes anything in your Paddle account. You can delete the key in Paddle at any time to revoke access."],
  ["Which devices does it work on?", "Mac with macOS 14 Sonoma or later, and iPhone and iPad with iOS 17 or later. Your accounts follow you between devices through iCloud."],
  ["Does it work with Paddle Classic?", "No. Wakemint works with Paddle Billing, Paddle's current platform. Sandbox accounts work too, which is handy for trying it out."],
  ["How is revenue counted?", "Revenue is what you earn after tax and Paddle's fee, from completed sales, in the currency Paddle pays you in (or the one you choose). Days follow your device's time zone."],
  ["Can I connect more than one Paddle account?", "Yes. Add each account in Settings, Accounts, and switch between them in the app."],
  ["Should I get the Mac App Store version or the download?", "Either, but install only one: they are the same app and share your accounts. The download from wakemint.app updates itself; the App Store version is updated by the App Store."],
];
