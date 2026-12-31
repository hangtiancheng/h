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

function throttle3<Args extends unknown[]>(
  fn: (this: unknown, ...args: Args) => void,
  t: number,
): (this: unknown, ...args: Args) => void {
  let nextCallTime = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;

  return function (this: unknown, ...args: Args): void {
    const ctx = this;
    const delay = Math.max(0, nextCallTime - Date.now());
    clearTimeout(timer ?? undefined);
    timer = setTimeout(() => {
      fn.call(ctx, ...args);
      nextCallTime = Date.now() + t;
    }, delay);
  };
}

export { debounce, throttle, throttle2, throttle3 };
