/**
 * Tampermonkey userscript: neutralize `debugger` statements by intercepting
 * the Function constructor. Kept as JS — it patches a built-in prototype at
 * runtime, which strict TS typing cannot express cleanly.
 */
/** @type {Function} */
const _constructor = Function.prototype.constructor;
/**
 * @param {...string} args
 * @returns {Function}
 */
Function.prototype.constructor = function (...args) {
  if (args.some((a) => typeof a === "string" && a.includes("debugger"))) {
    return function () {};
  }
  return _constructor.apply(this, args);
};
