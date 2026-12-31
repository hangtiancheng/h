// @ts-check
/**
 * Tampermonkey userscript: force the Yukino font stack onto every element.
 * Runs in the browser; kept as JS because Tampermonkey executes it directly.
 */
(function () {
  "use strict";
  /** @type {string} */
  const __font_sans = `Yukino, "Maple Mono", Menlo, "Cascadia Code", "Sarasa Gothic SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
  /** @type {string} */
  const __font_mono = `Yukino, "Maple Mono", Menlo, "Cascadia Code", "Sarasa Gothic SC", "PingFang SC", "Microsoft YaHei", monospace`;
  const css = `
    html, body, body * {
      font-family: ${__font_sans} !important;
    }
    ${
      __font_mono
        ? `
    code, pre, kbd, samp, tt, textarea, input[type="text"] {
      font-family: ${__font_mono} !important;
    }`
        : ""
    }
  `;

  const style = document.createElement("style");
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);
})();
