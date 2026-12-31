declare global {
  interface Array<T> {
    flat2(depth?: number): unknown[];
    flat3(depth?: number): unknown[];
  }
}

Array.prototype.flat2 = function (this: unknown[], depth = 1): unknown[] {
  if (this.length === 0) {
    return [];
  }
  if (depth > 0) {
    return this.reduce<unknown[]>((acc, val) => {
      if (Array.isArray(val)) {
        return acc.concat(val.flat(depth - 1));
      } else {
        return acc.concat(val);
      }
    }, []);
  } else {
    return this.slice();
  }
};

Array.prototype.flat3 = function (this: unknown[], depth = 1): unknown[] {
  if (this.length === 0) {
    return [];
  }
  const res: unknown[] = [];

  const dfs = (arr: unknown[], depth: number): void => {
    for (const item of arr) {
      if (Array.isArray(item) && depth > 0) {
        dfs(item, depth - 1);
      } else {
        res.push(item);
      }
    }
  };

  dfs(this, depth);
  return res;
};

const arr = [1, 2, [3, 4, [5, 6, [7, 8, 9]]]];
console.log(arr.flat(1));
console.log(arr.flat(1));
console.log(arr.flat(1));

console.log(arr.flat(2));
console.log(arr.flat(2));
console.log(arr.flat(2));

console.log(arr.flat(Infinity));
console.log(arr.flat(Infinity));
console.log(arr.flat(Infinity));

export {};
