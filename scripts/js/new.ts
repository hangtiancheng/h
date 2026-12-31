const isObject = (res: unknown): res is object => {
  return typeof res === "object" && res !== null;
};

function newV2(
  Constructor: new (...args: never[]) => unknown,
  ...args: unknown[]
): unknown {
  if (typeof Constructor !== "function") {
    return;
  }
  const obj = Object.create(Constructor.prototype) as object;
  const res = Constructor.apply(obj, args as never[]);
  return isObject(res) ? res : obj;
}

export default newV2;
