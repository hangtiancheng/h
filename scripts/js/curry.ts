type Curried = (...args: number[]) => number | Curried;

function curry(fn: (...args: number[]) => number): Curried {
  const aggregatedArgs: number[] = [];
  return function curried(this: unknown, ...args: number[]): number | Curried {
    if (args.length === 0) {
      return fn.apply(this, aggregatedArgs);
    }
    aggregatedArgs.push(...args);
    return curried;
  };
}

const sum = (...args: number[]): number => {
  return args.reduce((a, b) => a + b, 0);
};

const curriedSum = curry(sum);

curriedSum(1);
curriedSum(2);
curriedSum(3, 4);

curriedSum();

export {};
