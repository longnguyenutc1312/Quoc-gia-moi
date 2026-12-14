import { createRng } from './core/rng';
import { REGIONS, type RegionDefinition } from '@/data/regions';

export interface GeneratedMap {
  regions: Array<RegionDefinition & { svgPath: string; labelPos: [number, number] }>;
  eezPath: string;
  islands: string[];
  seed: number;
}

function parsePoints(path: string): Array<[number, number]> {
  return Array.from(path.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g), (match) => [
    Number(match[1]),
    Number(match[2]),
  ]);
}

/** Sinh sáu vùng liền kề bằng cách dịch chuyển nhất quán các đỉnh chung rồi làm mềm biên. */
export function generateMap(seed: number): GeneratedMap {
  const random = createRng(seed || 1);
  const vertexOffsets = new Map<string, [number, number]>();
  const offsetFor = (x: number, y: number): [number, number] => {
    const key = `${Math.round((x - 150) * 1.25 + 150)},${Math.round((y - 125) * 1.18 + 125)}`;
    let offset = vertexOffsets.get(key);
    if (!offset) {
      const edgeWeight = x < 42 || x > 266 || y < 24 || y > 226 ? 0.7 : 1;
      offset = [(random() - 0.5) * 16 * edgeWeight, (random() - 0.5) * 16 * edgeWeight];
      vertexOffsets.set(key, offset);
    }
    return offset;
  };

  const regions = REGIONS.map((region) => {
    const raw = parsePoints(region.svgPath);
    const points = raw.map(([x, y], index) => {
      const [dx, dy] = offsetFor(x, y);
      const next = raw[(index + 1) % raw.length];
      const [nextDx, nextDy] = offsetFor(next[0], next[1]);
      const transform = (px: number, py: number, ox: number, oy: number): [number, number] => [
        (px - 150) * 1.25 + 150 + ox,
        (py - 125) * 1.18 + 125 + oy,
      ];
      const start = transform(x, y, dx, dy);
      const end = transform(next[0], next[1], nextDx, nextDy);
      const control: [number, number] = [
        (start[0] + end[0]) / 2 + (random() - 0.5) * 5,
        (start[1] + end[1]) / 2 + (random() - 0.5) * 5,
      ];
      return { start, end, control };
    });
    const labelPos: [number, number] = [
      points.reduce((sum, point) => sum + point.start[0], 0) / points.length,
      points.reduce((sum, point) => sum + point.start[1], 0) / points.length,
    ];
    const svgPath = points.map((segment, index) =>
      `${index === 0 ? `M ${segment.start[0].toFixed(1)},${segment.start[1].toFixed(1)}` : ''} Q ${segment.control[0].toFixed(1)},${segment.control[1].toFixed(1)} ${segment.end[0].toFixed(1)},${segment.end[1].toFixed(1)}`,
    ).join('') + ' Z';
    return { ...region, svgPath, labelPos };
  });

  const islands = [0, 1, 2].map(() => {
    const x = 302 + random() * 34;
    const y = 70 + random() * 125;
    const rx = 3.5 + random() * 3.5;
    const ry = 2.5 + random() * 3;
    return `M ${(x - rx).toFixed(1)},${y.toFixed(1)} Q ${x.toFixed(1)},${(y - ry * 1.5).toFixed(1)} ${(x + rx).toFixed(1)},${y.toFixed(1)} Q ${x.toFixed(1)},${(y + ry * 1.5).toFixed(1)} ${(x - rx).toFixed(1)},${y.toFixed(1)} Z`;
  });

  return {
    regions,
    eezPath: 'M 270,45 C 302,28 353,40 356,78 C 365,121 356,178 360,222 C 347,250 292,244 250,232 C 281,204 296,178 277,145 C 262,111 267,75 270,45 Z',
    islands,
    seed: seed >>> 0,
  };
}
