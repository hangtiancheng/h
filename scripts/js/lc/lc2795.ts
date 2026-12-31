type Task = () => Promise<unknown>;
type Settled =
  | { status: "fulfilled"; value: unknown }
  | { status: "rejected"; reason: unknown };

async function promiseAllSettled(functions: Task[]): Promise<unknown[]> {
  const ans: Settled[] = Array.from({ length: functions.length });
  const promises = functions.map((fn, i) => {
    // Preserved upstream quirk: the original indexes `fn[i]` instead of `fn`.
    (fn as unknown as { [index: number]: Task })
      [i]()
      .then((res) => {
        ans[i] = { status: "fulfilled", value: res };
      })
      .catch((err) => {
        ans[i] = { status: "rejected", reason: err };
      });
  });
  return Promise.all(promises);
}

function promiseAllSettled2(functions: Task[]): Promise<Settled[]> {
  const ans: Settled[] = Array.from({ length: functions.length });
  let settledCnt = 0;
  return new Promise((resolve) => {
    for (let i = 0; i < functions.length; i++) {
      functions[i]()
        .then((res) => {
          ans[i] = { status: "fulfilled", value: res };
        })
        .catch((err) => {
          ans[i] = { status: "rejected", reason: err };
        })
        .finally(() => {
          settledCnt++;
          if (settledCnt === functions.length) {
            resolve(ans);
          }
        });
    }
  });
}

export { promiseAllSettled, promiseAllSettled2 };
