/* eslint-disable @typescript-eslint/no-this-alias */
const obj: {
  name: string;
  age: number;
  job: string;
  [Symbol.iterator]?: () => Generator<unknown>;
} = {
  name: "yukino",
  age: 24,
  job: "frontend",
};

obj[Symbol.iterator] = function* () {
  for (const key in obj) {
    yield (obj as { [key: string]: unknown })[key];
  }
  return;
};

for (const val of obj as Iterable<unknown>) {
  console.log(val);
}

const obj2 = {
  name: "yukino2",
  age: 25,
  job: "backend",
};

Object.defineProperty(obj2, Symbol.iterator, {
  writable: false,
  enumerable: false,
  configurable: false,
  value: function (this: typeof obj2) {
    let index = 0;
    const ctx = this;
    const keys = Object.keys(ctx);
    return {
      next() {
        return {
          done: index >= keys.length,
          value: (ctx as { [key: string]: unknown })[keys[index++]],
        };
      },
    };
  },
});

for (const val of obj2 as unknown as Iterable<unknown>) {
  console.log(val);
}

export {};
