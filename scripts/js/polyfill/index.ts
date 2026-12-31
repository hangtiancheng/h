interface FrameTask {
  id: number;
  callback: (time?: number) => void;
  cancelled: boolean;
}

const taskQueues: FrameTask[] = [];
const frameDuration = 1000 / 60;

let id = 0;
let latestCallTimestamp = 0;

if (!globalThis.requestAnimationFrame) {
  globalThis.requestAnimationFrame = function (
    callback: FrameRequestCallback,
  ): number {
    if (taskQueues.length === 0) {
      const now = Date.now();
      const nextCallDelay = Math.max(
        0,
        frameDuration - (now - latestCallTimestamp),
      );
      latestCallTimestamp = nextCallDelay + now;
      setTimeout(() => {
        const queueCloned = [...taskQueues];
        taskQueues.length = 0;
        for (const task of queueCloned) {
          if (!task.cancelled) {
            try {
              task.callback();
            } catch (e) {
              setTimeout(function () {
                throw e;
              }, e as number);
            }
          }
        }
      }, Math.round(nextCallDelay));
    }
    taskQueues.push({
      id: ++id,
      callback: callback as (time?: number) => void,
      cancelled: false,
    });
    return id;
  };
}

if (!globalThis.cancelAnimationFrame) {
  globalThis.cancelAnimationFrame = function (requestId: number): void {
    for (const task of taskQueues) {
      if (task.id === requestId) {
        task.cancelled = true;
        return;
      }
    }
  };
}

export {};
