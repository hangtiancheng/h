/* eslint-disable @typescript-eslint/no-this-alias */
function debounce<Args extends unknown[]>(
  fn: (this: unknown, ...args: Args) => void,
  delay = 500,
): (this: unknown, ...args: Args) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (this: unknown, ...args: Args): void {
    const ctx = this;
    if (timer) {
      clearTimeout(timer);
    }

    timer = setTimeout(() => {
      fn.call(ctx, ...args);
      timer = null;
    }, delay);
  };
}

function throttle<Args extends unknown[]>(
  fn: (this: unknown, ...args: Args) => void,
  delay = 500,
): (this: unknown, ...args: Args) => void {
  let lastTime = 0;

  return function (this: unknown, ...args: Args): void {
    const ctx = this;
    if (lastTime == 0) {
      fn.apply(ctx, args);
      lastTime = Date.now();
    }
    const remain = delay - (Date.now() - lastTime);
    if (remain <= 0) {
      fn.apply(ctx, args);
      lastTime = Date.now();
    }
  };
}

function throttle2<Args extends unknown[]>(
  fn: (this: unknown, ...args: Args) => void,
  delay = 500,
): (this: unknown, ...args: Args) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;

  return function (this: unknown, ...args: Args): void {
    const ctx = this;
    if (timer) {
      return;
    }
    timer = setTimeout(() => {
      fn.call(ctx, ...args);
      timer = null;
    }, delay);
  };
}

const fn = console.log;
const throttledFn = throttle(fn);

throttledFn("Hello 1");
throttledFn("Hello 2");

setTimeout(() => {
  throttledFn("Hello 3");
}, 300);

setTimeout(() => {
  throttledFn("Hello 4");
  throttledFn("Hello 5");
}, 700);

export { debounce, throttle, throttle2 };
