declare global {
  interface Array<T> {
    map2<U>(
      callback: (this: unknown, value: T, index: number, array: T[]) => U,
    ): U[] | undefined;
    map3<U>(
      callback: (this: unknown, value: T, index: number, array: T[]) => U,
    ): U[] | undefined;
    reduce2<U>(
      callback: (acc: U, curVal: T, curIdx: number, array: T[]) => U,
      initialValue?: U,
    ): U | undefined;
  }
}

Array.prototype.map2 = function <T, U>(
  this: T[],
  callback: (this: unknown, value: T, index: number, array: T[]) => U,
): U[] | undefined {
  if (!Array.isArray(this) || typeof callback !== "function") {
    return;
  }
  const ans = new Array<U>(this.length);
  for (let i = 0; i < this.length; i++) {
    if (i in this) {
      ans[i] = callback.call(this, this[i], i, this);
    }
  }
  return ans;
};

Array.prototype.map3 = function <T, U>(
  this: T[],
  callback: (this: unknown, value: T, index: number, array: T[]) => U,
): U[] | undefined {
  if (!Array.isArray(this) || typeof callback !== "function") {
    return;
  }
  return this.reduce<U[]>((ans, curVal, curIdx, arr) => {
    ans[curIdx] = callback.call(this, curVal, curIdx, arr);
    return ans;
  }, []);
};

Array.prototype.reduce2 = function <T, U>(
  this: T[],
  callback: (acc: U, curVal: T, curIdx: number, array: T[]) => U,
  initialValue?: U,
): U | undefined {
  if (!Array.isArray(this) || typeof callback !== "function") {
    return;
  }
  let ans: U | undefined;
  if (initialValue !== undefined) {
    ans = initialValue;
  }
  for (let i = 0; i < this.length; i++) {
    if (i in this) {
      ans = callback(ans as U, this[i], i, this);
    }
  }
  return ans;
};

const arr = [1, , 2, , , 3] as number[];

const res = arr.map((curVal, curIdx, arr) => curVal * curVal);
console.log(res);

const res2 = arr.map2((curVal, curIdx, arr) => curVal * curVal);
console.log(res2);

const res3 = arr.map3((curVal, curIdx, arr) => curVal * curVal);
console.log(res3);

const res4 = arr.reduce((accVal, curVal, curIdx, arr) => accVal + curVal, 0);
console.log(res4);

const res5 = arr.reduce2((accVal, curVal, curIdx, arr) => accVal + curVal, 0);
console.log(res5);

function task1(val: number): Promise<number> {
  return new Promise((resolve) => resolve(val + 1));
}

function task2(val: number): Promise<number> {
  return new Promise((resolve) => resolve(val * 2));
}

function task3(val: number): number {
  return val * 3;
}

function bootstrap(
  taskArr: ((val: number) => Promise<number> | number)[],
  val: number,
): Promise<number> {
  return taskArr.reduce<Promise<number>>((p, curTask) => {
    console.log(p);
    return p.then(curTask);
  }, Promise.resolve(val));
}

bootstrap([task1, task2, task3], 1).then(console.log);

export {};
