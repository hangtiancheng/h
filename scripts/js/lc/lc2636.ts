type Task = () => Promise<unknown>;

function promisePool(funcs: Task[], n: number): Promise<unknown[]> {
  const mapFn = (f: Task) =>
    async function (...args: unknown[]): Promise<void> {
      await f(...(args as []));
      if (pendingQueue.length > 0) {
        await (pendingQueue.shift() as () => Promise<void>)();
      }
    };
  let pendingQueue: (() => Promise<void>)[] = funcs.slice(n).map(mapFn);
  const workQueue = funcs.slice(0, n).map(mapFn);
  return Promise.all(workQueue.map((f) => f()));
}

function promisePool2(funcs: Task[], n: number): Promise<unknown[]> {
  const resArr: unknown[] = [];
  const iter = funcs.entries();
  const work = async (
    iter: IterableIterator<[number, Task]>,
  ): Promise<void> => {
    for (const [idx, task] of iter) {
      const res = await task();
      resArr[idx] = res;
    }
  };
  const workers = new Array<IterableIterator<[number, Task]>>(n)
    .fill(iter)
    .map(work);
  return Promise.all(workers).then(() => resArr);
}

function promisePool3(funcs: Task[], n: number): Promise<unknown[]> {
  const resArr: unknown[] = [];
  let idx = 0;
  const run = async (): Promise<void> => {
    while (idx < funcs.length) {
      const curIdx = idx++;
      resArr[curIdx] = await funcs[curIdx]();
    }
  };
  const workers = new Array<void>(n).fill(undefined).map(run);
  return Promise.all(workers).then(() => resArr);
}

async function promisePool4(funcs: Task[], n: number): Promise<unknown[]> {
  const workQueue = new Set<Promise<void>>();
  const resArr: unknown[] = [];
  for (const task of funcs) {
    const p: Promise<void> = task().then((res) => {
      resArr.push(res);
      workQueue.delete(p);
    });
    workQueue.add(p);
    if (workQueue.size >= n) {
      await Promise.race(workQueue);
    }
  }
  await Promise.allSettled(workQueue);
  return resArr;
}

(async () => {
  const res = await promisePool4(
    [
      () => Promise.resolve(1),
      () => Promise.resolve(2),
      () => Promise.resolve(3),
    ],
    2,
  );
  console.log("promisePool4", res);
})();

(async () => {
  const res = await promisePool(
    [
      () => Promise.resolve(1),
      () => Promise.resolve(2),
      () => Promise.resolve(3),
    ],
    2,
  );
  console.log("promisePool", res);
})();

(async () => {
  const res = await promisePool2(
    [
      () => Promise.resolve(1),
      () => Promise.resolve(2),
      () => Promise.resolve(3),
    ],
    2,
  );
  console.log("promisePool2", res);
})();

(async () => {
  const res = await promisePool3(
    [
      () => Promise.resolve(1),
      () => Promise.resolve(2),
      () => Promise.resolve(3),
    ],
    2,
  );
  console.log("promisePool3", res);
})();

export { promisePool, promisePool2, promisePool3, promisePool4 };
