type InfiniteObject = { [key: string]: () => string | symbol };

function createInfiniteObject(): InfiniteObject {
  const obj: InfiniteObject = {};
  return new Proxy(obj, {
    get(target, p) {
      return () => p;
    },
  });
}

const obj = createInfiniteObject();
console.log(obj.abc123());

export {};
