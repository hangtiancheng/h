export function promisePool(
  functions: (() => Promise<unknown>)[],
  n: number,
): Promise<unknown[] | undefined> {
  return new Promise((resolve) => {
    if (functions.length === 0) {
      resolve(undefined);
    }
    const buf: (Promise<void> | null)[] = Array.from({ length: n }, () => null);
    let count = 0;

    const ans: unknown[] = Array.from({ length: functions.length });
    const pending: number[] = [];

    const addTask = (i: number): void => {
      for (let j = 0; j < n; j++) {
        const t = functions[i];
        if (buf[j] === null) {
          buf[j] = t()
            .then((res) => {
              ans[i] = res;
              buf[j] = null;
              count++;
              if (count === functions.length) {
                resolve(ans);
              }
            })
            .finally(() => {
              if (pending.length > 0) {
                const index = pending.shift();
                addTask(index as number);
              }
            });

          return;
        }
      }

      pending.push(i);
    };

    for (let i = 0; i < functions.length; i++) {
      addTask(i);
    }
  });
}

export function promisePool2(
  functions: (() => Promise<unknown>)[],
  n: number,
): Promise<unknown[]> {
  const tasks: [() => Promise<unknown>, number][] = functions.map((f, i) => [
    f,
    i,
  ]);
  const ans: unknown[] = Array.from({ length: functions.length });

  // eslint-disable-next-line no-async-promise-executor
  return new Promise(async (resolve) => {
    await Promise.all(
      Array.from({ length: n }, async () => {
        while (tasks.length > 0) {
          const [f, i] = tasks.shift() as [() => Promise<unknown>, number];
          const r = await f();
          ans[i] = r;
        }
      }),
    );

    resolve(ans);
  });
}
