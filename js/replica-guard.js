/*
 * Replica guard: not part of the live site.
 *
 * The live contact forms (js/main.js, js/lp-contact.js) send every enquiry to the
 * company's real inbox (Web3Forms) and to its Google Form. In this replica those
 * requests never leave the browser. They get a simulated success after a short
 * delay, so the sending spinner and the thank-you screen behave as on the live site.
 * Remove this file and its <script> tags only when the site really goes live.
 */
(function () {
  "use strict";
  var realFetch = window.fetch && window.fetch.bind(window);
  if (!realFetch) return;
  var LIVE_ENDPOINT = /^https:\/\/(api\.web3forms\.com|docs\.google\.com\/forms)\//;

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || String(input);
    var method = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
    var abs = new URL(url, location.href);
    if (method === "POST" && (LIVE_ENDPOINT.test(abs.href) || abs.origin === location.origin)) {
      console.info("[replica] form submission kept local, nothing was sent:", abs.href);
      return new Promise(function (resolve) {
        setTimeout(function () {
          resolve(new Response(JSON.stringify({ success: true, message: "replica: not sent" }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
          }));
        }, 700);
      });
    }
    return realFetch(input, init);
  };
})();
