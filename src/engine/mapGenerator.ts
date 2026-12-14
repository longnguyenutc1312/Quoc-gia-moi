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

function edgeKey(a: [number, number], b: [number, number]): string {
  const sa = `${a[0]},${a[1]}`;
  const sb = `${b[0]},${b[1]}`;
  return sa < sb ? `${sa}|${sb}` : `${sb}|${sa}`;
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

  // Đếm số lần xuất hiện của mỗi cạnh để phân biệt biên giới nội địa (chia sẻ) và bờ biển ngoài
  const parsedRegions = REGIONS.map((region) => ({
    region,
    raw: parsePoints(region.svgPath),
  }));
  const edgeCounts = new Map<string, number>();
  for (const { raw } of parsedRegions) {
    for (let i = 0; i < raw.length; i++) {
      const key = edgeKey(raw[i], raw[(i + 1) % raw.length]);
      edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + 1);
    }
  }

  // Lưu điểm điều khiển cho biên giới nội địa để hai vùng kề nhau khớp khít
  const sharedControls = new Map<string, [number, number]>();

  const regions = parsedRegions.map(({ region, raw }) => {
    const transformedVertices: Array<[number, number]> = raw.map(([x, y]) => {
      const [dx, dy] = offsetFor(x, y);
      return [(x - 150) * 1.25 + 150 + dx, (y - 125) * 1.18 + 125 + dy];
    });

    const segments: Array<{ start: [number, number]; end: [number, number]; control: [number, number] }> = [];
    for (let index = 0; index < raw.length; index++) {
      const nextIndex = (index + 1) % raw.length;
      const start = transformedVertices[index];
      const end = transformedVertices[nextIndex];
      const key = edgeKey(raw[index], raw[nextIndex]);
      const isOuterEdge = (edgeCounts.get(key) ?? 1) === 1;

      if (isOuterEdge) {
        // Uốn cong mềm các cạnh bờ biển / biên ngoài bằng điểm trung gian + đường cong Q có seed
        const dx = end[0] - start[0];
        const dy = end[1] - start[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const scale = Math.min(1, len / 45);
        const amp1 = (random() - 0.5) * 14 * scale;
        const amp2 = (random() - 0.5) * 14 * scale;
        const p1: [number, number] = [start[0] + dx / 3 + nx * amp1, start[1] + dy / 3 + ny * amp1];
        const p2: [number, number] = [start[0] + (2 * dx) / 3 + nx * amp2, start[1] + (2 * dy) / 3 + ny * amp2];

        const subPoints: Array<[number, number]> = [start, p1, p2, end];
        for (let s = 0; s < subPoints.length - 1; s++) {
          const a = subPoints[s];
          const b = subPoints[s + 1];
          const cOffset = (random() - 0.5) * 7 * scale;
          const control: [number, number] = [
            (a[0] + b[0]) / 2 + nx * cOffset,
            (a[1] + b[1]) / 2 + ny * cOffset,
          ];
          segments.push({ start: a, end: b, control });
        }
      } else {
        let control = sharedControls.get(key);
        if (!control) {
          control = [
            (start[0] + end[0]) / 2 + (random() - 0.5) * 5,
            (start[1] + end[1]) / 2 + (random() - 0.5) * 5,
          ];
          sharedControls.set(key, control);
        }
        segments.push({ start, end, control });
      }
    }

    const labelPos: [number, number] = [
      transformedVertices.reduce((sum, pt) => sum + pt[0], 0) / transformedVertices.length,
      transformedVertices.reduce((sum, pt) => sum + pt[1], 0) / transformedVertices.length,
    ];
    const svgPath = segments.map((segment, index) =>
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
