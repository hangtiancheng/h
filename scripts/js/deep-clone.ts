function deepClone<T>(obj: T, seen = new WeakMap<object, unknown>()): T {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  if (seen.has(obj)) {
    return seen.get(obj) as T;
  }

  let clone: object;

  if (obj instanceof Date) {
    clone = new Date(obj);
    seen.set(obj, clone);
    return clone as T;
  }

  if (obj instanceof RegExp) {
    const regExpClone = new RegExp(obj.source, obj.flags);
    regExpClone.lastIndex = obj.lastIndex;
    seen.set(obj, regExpClone);
    return regExpClone as T;
  }

  clone = Array.isArray(obj) ? [] : {};
  seen.set(obj, clone);

  for (const key in obj) {
    // eslint-disable-next-line no-prototype-builtins
    if (obj.hasOwnProperty(key)) {
      (clone as { [key: string]: unknown })[key] = deepClone(
        (obj as { [key: string]: unknown })[key],
        seen,
      );
    }
  }

  return clone as T;
}

export default deepClone;
