// @ts-check
/**
 * Tampermonkey userscript: re-enable text selection and swallow copy/cut/
 * keydown/contextmenu/selectstart handlers installed by the page.
 * Runs in the browser; kept as JS because Tampermonkey executes it directly.
 */
(function () {
  "use strict";

  const style = document.createElement("style");
  style.textContent = `
        *, *::before, *::after {
          user-select: text !important;
          -webkit-user-select: text !important;
          -webkit-touch-callout: default !important;
        }
      `;
  (document.head || document.documentElement).appendChild(style);
  /** @type {string[]} */
  const events = ["copy", "cut", "keydown", "contextmenu", "selectstart"];
  events.forEach((evt) => {
    document.addEventListener(evt, (e) => e.stopImmediatePropagation(), true);
  });
})();
