const lexGreaterPermutation = (s: string, target: string): string => {
  let ans = "";
  const n = s.length;
  const used = Array.from({ length: n }, () => false);

  const prefixCompare = (a: string, b: string): number => {
    const len = Math.min(a.length, b.length);
    return a.slice(0, len).localeCompare(b.slice(0, len));
  };

  const dfs = (item: string): void => {
    if (prefixCompare(item, ans) > 0) {
      return;
    }
    if (item.length === n) {
      if (item.localeCompare(target) > 0) {
        if (ans === "" || item.localeCompare(ans) < 0) {
          ans = item;
          return;
        }
      }
    }

    for (let i = 0; i < n; i++) {
      if (!used[i]) {
        used[i] = true;

        dfs(item + s[i]);

        used[i] = false;
      }
    }
  };

  dfs("");

  return ans;
};

const maybeNumber = (a: unknown): string | number => {
  if (typeof a === "number") {
    return !Number.isNaN(a) ? String(a) : NaN;
  }
  if (typeof a === "bigint") {
    return String(a);
  }
  if (typeof a === "string") {
    for (let i = 0; i < a.length; i++) {
      // ASCII "0".."9" (the original compared charCodeAt against "0"/"9").
      if (a.charCodeAt(i) < 48 || a.charCodeAt(i) > 57) {
        return NaN;
      }
    }
    return a.replace(/^0+/, "") || "0";
  }
  return NaN;
};

function multiple(a: string, b: string): string {
  a = a.replace(/^0+/, "") || "0";
  b = b.replace(/^0+/, "") || "0";
  if (a === "0" || b === "0") {
    return "0";
  }

  const charCode0 = "0".charCodeAt(0);
  const ansArr = Array.from({ length: a.length + b.length }, () => 0);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const aItem = a.charCodeAt(i) - charCode0;
      const bItem = b.charCodeAt(j) - charCode0;

      const mul = aItem * bItem + ansArr[i + j + 1];
      ansArr[i + j + 1] = mul % 10;
      ansArr[i + j] += Math.floor(mul / 10);
    }
  }
  const ans = ansArr.join("").replace(/^0+/, "");
  return ans;
}

const a = multiple("12", "34");
const b = 12 * 34;
console.log(a, b);

export {};
