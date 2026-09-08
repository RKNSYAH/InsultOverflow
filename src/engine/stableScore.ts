function hash(value: string) {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

export function stableScore(value: string, minimum: number, maximum: number) {
  console.log(minimum + (hash(value) % (maximum - minimum + 1)));
  return minimum + (hash(value) % (maximum - minimum + 1));
}
