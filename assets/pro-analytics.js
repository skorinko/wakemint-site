// Analytics for the Pro checkout on /pro/, kept out of the page's own script so the page and its
// translations stay as they are. Loaded right after paddle.js and before the page calls
// Paddle.Initialize, it adds three things:
//
// - `buy_clicked` with the plan (monthly, yearly, lifetime) when a plan button is pressed;
// - `checkout_opened` / `checkout_completed` from Paddle's checkout events, like mailkin.app's buy.js;
// - the visit's attribution (utm_* / ref from analytics.js, which the app's Pro link fills with
//   utm_source=<download source>&utm_medium=app) as the checkout's customData. The license server
//   copies it onto the `purchase` event, so each sale is credited to where the buyer came from.
//
// Nothing personal is sent: no email, name or license key.
(function () {
  if (!window.Paddle) return;
  // Which checkout this is, from the page's own Paddle.Environment.set("sandbox").
  var isSandbox = false;
  var setEnvironment = Paddle.Environment.set;
  Paddle.Environment.set = function (name) {
    isSandbox = name === "sandbox";
    return setEnvironment.call(Paddle.Environment, name);
  };
  var sandbox = function () { return isSandbox; };
  function capture(name, props) {
    if (window.posthog) posthog.capture(name, props || {});
  }

  var initialize = Paddle.Initialize;
  Paddle.Initialize = function (options) {
    var own = options && options.eventCallback;
    return initialize.call(Paddle, Object.assign({}, options, {
      eventCallback: function (event) {
        if (event && event.name === "checkout.loaded") capture("checkout_opened", { sandbox: sandbox() });
        if (event && event.name === "checkout.completed") capture("checkout_completed", { sandbox: sandbox() });
        if (own) own(event);
      }
    }));
  };

  var open = Paddle.Checkout.open;
  Paddle.Checkout.open = function (options) {
    // Analytics must never stop a checkout: without attribution it opens as the page asked.
    var attribution = {};
    try { attribution = window.wakemintAttribution ? window.wakemintAttribution() : {}; } catch (e) { }
    return open.call(Paddle.Checkout, Object.assign({}, options, {
      customData: Object.assign({ source: "wakemint.app/pro" }, attribution, options && options.customData)
    }));
  };

  document.addEventListener("click", function (e) {
    var button = e.target.closest && e.target.closest("[data-plan]");
    if (button) capture("buy_clicked", { plan: button.getAttribute("data-plan"), placement: "pro_page", sandbox: sandbox() });
  }, true);
})();
