type Curried = (...args: number[]) => number | Curried;

function curry(fn: (...args: number[]) => number): Curried {
  const aggregatedArgs: number[] = [];
  const argsCnt = fn.length;
  return function curried(this: unknown, ...args: number[]): number | Curried {
    aggregatedArgs.push(...args);
    if (aggregatedArgs.length === argsCnt) {
      return fn.apply(this, aggregatedArgs);
    }
    return curried;
  };
}

function sum(a: number, b: number): number {
  return a + b;
}
const curriedSum = curry(sum);
const ans = (curriedSum(1) as Curried)(2) as number;
console.log(ans);

export {};
