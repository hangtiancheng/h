function* cycleGenerator(
  arr: number[],
  startIndex: number,
): Generator<number, never, number> {
  let idx = startIndex;
  while (true) {
    const val = yield arr[idx];
    console.log(val);
    idx = (((idx + val) % arr.length) + arr.length) % arr.length;
  }
}

export default cycleGenerator;
