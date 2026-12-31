/** LeetCode 2692 — make an object immutable via Proxy. */
const disabledArrayMethods = new Set<PropertyKey>([
  "pop",
  "push",
  "shift",
  "unshift",
  "splice",
  "sort",
  "reverse",
]);

function makeImmutable<T extends object>(obj: T): T {
  return new Proxy(obj, {
    get(target, property, receiver) {
      const value: unknown = Reflect.get(target, property, receiver);
      if (
        Array.isArray(target) &&
        disabledArrayMethods.has(property) &&
        typeof value === "function"
      ) {
        return () => {
          throw `Error Calling Method: ${String(property)}`;
        };
      }
      return typeof value === "object" && value !== null
        ? makeImmutable(value)
        : value;
    },
    set(target, property) {
      const operation = Array.isArray(target) ? "Modifying Index" : "Modifying";
      throw `Error ${operation}: ${String(property)}`;
    },
  });
}

const obj = makeImmutable({ x: 5 });
obj.x = 5;
