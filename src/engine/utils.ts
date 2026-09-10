export function clamp(value: number, minimum = 0, maximum = 100): number {
  return Math.max(minimum, Math.min(Math.round(value), maximum));
}
