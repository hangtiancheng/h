function throttle<Args extends unknown[]>(
  fn: (...args: Args) => void,
  t: number,
): (...args: Args) => void {
  let nextCallTime = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (...args: Args): void {
    const delay = Math.max(0, nextCallTime - Date.now());
    clearTimeout(timer ?? undefined);
    timer = setTimeout(() => {
      fn(...args);
      nextCallTime = Date.now() + t;
    }, delay);
  };
}

export default throttle;
