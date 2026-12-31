function delayAll(
  functions: (() => unknown)[],
  ms: number,
): (() => Promise<unknown>)[] {
  return functions.map((fn) => {
    return () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(fn());
        }, ms);
      });
    };
  });
}

export default delayAll;
