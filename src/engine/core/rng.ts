export interface RngResult<T> {
  value: T;
  nextState: number;
}

/** Tạo hàm PRNG có trạng thái riêng, xác định hoàn toàn theo seed ban đầu. */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    const result = mulberry32(state);
    state = result.nextState;
    return result.value;
  };
}

/**
 * Bộ sinh số giả ngẫu nhiên xác định Mulberry32.
 * Nhận seed/state nguyên 32-bit và trả về số thực [0, 1) cùng state kế tiếp.
 */
export function mulberry32(state: number): RngResult<number> {
  let t = (state + 0x6d2b79f5) | 0;
  const nextState = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextState };
}

export function nextFloat(state: number): RngResult<number> {
  return mulberry32(state);
}

export function nextInt(state: number, min: number, maxInclusive: number): RngResult<number> {
  const { value, nextState } = mulberry32(state);
  const span = maxInclusive - min + 1;
  return {
    value: min + Math.floor(value * span),
    nextState,
  };
}
