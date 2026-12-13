import { describe, expect, it } from 'vitest';
import { mulberry32, nextInt } from './rng';

describe('rng (mulberry32)', () => {
  it('tạo chuỗi số xác định với cùng một seed', () => {
    let s1 = 2026;
    let s2 = 2026;
    const seq1: number[] = [];
    const seq2: number[] = [];

    for (let i = 0; i < 10; i += 1) {
      const r1 = mulberry32(s1);
      const r2 = mulberry32(s2);
      seq1.push(r1.value);
      seq2.push(r2.value);
      s1 = r1.nextState;
      s2 = r2.nextState;
    }

    expect(seq1).toEqual(seq2);
    expect(seq1.every((v) => v >= 0 && v < 1)).toBe(true);
  });

  it('nextInt trả về giá trị trong đoạn [min, maxInclusive]', () => {
    let state = 98765;
    for (let i = 0; i < 50; i += 1) {
      const res = nextInt(state, 3, 7);
      expect(res.value).toBeGreaterThanOrEqual(3);
      expect(res.value).toBeLessThanOrEqual(7);
      state = res.nextState;
    }
  });
});
