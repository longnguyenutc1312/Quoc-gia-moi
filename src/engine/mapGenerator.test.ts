import { describe, expect, it } from 'vitest';
import { generateMap } from './mapGenerator';

describe('generateMap', () => {
  it('giữ nguyên hình học với cùng seed', () => {
    expect(generateMap(20261214)).toEqual(generateMap(20261214));
  });

  it('tạo hình học khác nhau với seed khác nhau', () => {
    const a = generateMap(101);
    const b = generateMap(202);
    expect(a.regions.map((region) => region.svgPath)).not.toEqual(b.regions.map((region) => region.svgPath));
    expect(a.islands).not.toEqual(b.islands);
    expect(a.eezPath).toBe(b.eezPath);
  });

  it('tạo đủ sáu vùng hợp lệ và các tọa độ hữu hạn', () => {
    const map = generateMap(42);
    expect(map.regions).toHaveLength(6);
    for (const region of map.regions) {
      expect(region.svgPath).toMatch(/^M .* Q .* Q .* Z$/);
      expect(region.labelPos).toHaveLength(2);
      expect(region.labelPos.every(Number.isFinite)).toBe(true);
      expect(region.svgPath).not.toMatch(/NaN|Infinity/);
    }
    expect(map.islands).toHaveLength(3);
    expect(map.eezPath).toContain('C');
    expect(map.regions.map((region) => region.svgPath).join(' ')).toContain(' Q ');
    // Các vùng có bờ biển ngoài (như eastCoast) được chia nhiều đoạn Q để uốn cong mềm hơn
    const eastCoast = map.regions.find((region) => region.id === 'eastCoast');
    expect(eastCoast).toBeDefined();
    expect(eastCoast!.svgPath.match(/ Q /g)!.length).toBeGreaterThan(5);
  });
});
