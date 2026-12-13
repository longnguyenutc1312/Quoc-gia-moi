export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function weightedAverage(items: ReadonlyArray<{ value: number; weight: number }>): number {
  let totalWeight = 0;
  let sum = 0;
  for (const item of items) {
    if (item.weight <= 0) continue;
    sum += item.value * item.weight;
    totalWeight += item.weight;
  }
  return totalWeight === 0 ? 0 : sum / totalWeight;
}
