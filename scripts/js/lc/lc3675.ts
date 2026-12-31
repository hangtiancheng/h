type PlainObject = { [key: string]: unknown };
type JsonValue = unknown;

function jsonToMatrix(arr: JsonValue[]): (string | unknown[])[] {
  const paths = new Set<string>();
  const ans: PlainObject[] = Array.from({ length: arr.length }, () => ({}));
  const dfs = (path: string, el: unknown, ansIdx: number): void => {
    if (typeof el !== "object" || el === null) {
      path = path.slice(1);
      ans[ansIdx][path] = el;
      paths.add(path);
      return;
    }
    if (Array.isArray(el)) {
      el.forEach((item, idx) => {
        dfs(`${path}.${idx}`, item, ansIdx);
      });
    } else {
      const keys = Object.keys(el);
      keys.forEach((key) => {
        dfs(`${path}.${key}`, (el as PlainObject)[key], ansIdx);
      });
    }
  };
  arr.forEach((item, idx) => dfs("", item, idx));
  const sortedPaths = Array.from(paths);
  sortedPaths.sort();
  const rows = ans.map((item) => {
    const keys = new Set(Object.keys(item));
    const newItem: unknown[] = new Array(sortedPaths.length);
    for (let i = 0; i < sortedPaths.length; i++) {
      if (keys.has(sortedPaths[i])) {
        newItem[i] = item[sortedPaths[i]];
      } else {
        newItem[i] = "";
      }
    }
    return newItem;
  });
  return [sortedPaths, ...rows];
}

console.log(jsonToMatrix([{ a: { b: 1, c: 2 } }, { a: { b: 3, d: 4 } }]));
console.log(jsonToMatrix([{}, {}, {}]));

export {};
