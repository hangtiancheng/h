/** Demonstrate receiver binding with a temporary symbol property. */
type DemoFunction = (...args: unknown[]) => unknown;

interface Function {
  apply2(ctx: object, args: unknown[]): unknown;
  call2(ctx: object, ...args: unknown[]): unknown;
  bind2(ctx: object, ...args: unknown[]): DemoFunction;
}

function invokeWithReceiver(fn: DemoFunction, ctx: object, args: unknown[]) {
  const receiver = ctx as Record<symbol, DemoFunction>;
  const property = Symbol();
  receiver[property] = fn;
  try {
    return receiver[property](...args);
  } finally {
    delete receiver[property];
  }
}

Function.prototype.apply2 = function (this: DemoFunction, ctx, args) {
  return invokeWithReceiver(this, ctx, args);
};

Function.prototype.call2 = function (this: DemoFunction, ctx, ...args) {
  return invokeWithReceiver(this, ctx, args);
};

Function.prototype.bind2 = function (this: DemoFunction, ctx, ...args) {
  const fn = this;
  return function Bound(...rest: unknown[]) {
    const allArgs = [...args, ...rest];
    if (new.target) {
      return Reflect.construct(fn, allArgs);
    }
    return invokeWithReceiver(fn, ctx, allArgs);
  };
};
