type PlainObject = { [key: string]: unknown };

const isObject = (val: unknown): val is object =>
  typeof val === "object" && val !== null;

function deepMerge(obj1: unknown, obj2: unknown): unknown {
  if (
    !isObject(obj1) ||
    !isObject(obj2) ||
    (Array.isArray(obj1) && !Array.isArray(obj2)) ||
    (Array.isArray(obj2) && !Array.isArray(obj1))
  ) {
    if (obj2 === undefined) {
      return obj1;
    }
    return obj2;
  }
  const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);
  const res: PlainObject | unknown[] =
    Array.isArray(obj1) && Array.isArray(obj2) ? [] : {};
  for (const key of allKeys) {
    (res as PlainObject)[key] = deepMerge(
      key in obj1 ? (obj1 as PlainObject)[key] : undefined,
      key in obj2 ? (obj2 as PlainObject)[key] : undefined,
    );
  }
  return res;
}

deepMerge(
  { a: { b: { c: { d: { e: { f: "g" } } } } } },
  { a: { b: { d: { e: { f: { g: "h" } } } } } },
);

export {};
