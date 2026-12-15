import type { GameState, LegacyRecord } from '@/types';
import { buildLegacyRecord } from '@/engine/legacy/archetypes';
import { formatBillion } from '@/lib/format';
import { deriveNationVisuals, type NationVisualState, type SkyMode } from './sceneState';

export const SCENE_WIDTH = 360;
export const SCENE_HEIGHT = 120;

// Bảng màu 16-bit mở rộng (hỗ trợ 3 sắc độ sáng/trung/tối cho khối 3D & phản chiếu)
const PAL = {
  ink: '#0f172a',
  shadowDeep: '#1e1b2e',
  slateDark: '#313244',
  slate: '#475569',
  steel: '#94a3b8',
  steelLight: '#cbd5e1',
  cream: '#f5f0e1',
  creamShadow: '#d6ccb4',
  white: '#f8fafc',
  sunGold: '#fde047',
  amber: '#f59e0b',
  orange: '#ea580c',
  red: '#ef4444',
  crimson: '#991b1b',
  greenDark: '#14532d',
  greenMid: '#166534',
  green: '#22c55e',
  greenLight: '#4ade80',
  emerald: '#10b981',
  seaAbyss: '#0f295c',
  seaDeep: '#1e3a8a',
  seaMid: '#2563eb',
  seaLight: '#60a5fa',
  seaFoam: '#bae6fd',
  cyan: '#22d3ee',
  brownDark: '#451a03',
  brown: '#78350f',
  tan: '#d97706',
  sand: '#e2c792',
  mountainFar: '#64748b',
  mountainFarLit: '#94a3b8',
  mountainPurple: '#4c5678',
  hillMid: '#1e463a',
  hillMidLit: '#285e4e',
  snow: '#f1f5f9',
} as const;

const SKY_GRADIENTS: Record<SkyMode, [string, string, string, string, string, string]> = {
  clear: ['#1e3a8a', '#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#bae6fd'],
  smog: ['#292524', '#44403c', '#57534e', '#78716c', '#a8a29e', '#d6d3d1'],
  martial: ['#020617', '#0f172a', '#1e293b', '#334155', '#475569', '#7f1d1d'],
  golden: ['#7c2d12', '#b45309', '#d97706', '#f59e0b', '#fbbf24', '#fef08a'],
};

const PARTNER_FLAG_COLORS: Array<[string, string]> = [
  ['#ef4444', '#facc15'],
  ['#2563eb', '#f8fafc'],
  ['#16a34a', '#facc15'],
  ['#dc2626', '#2563eb'],
];

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function drawDitherBand(
  ctx: CanvasRenderingContext2D,
  y: number,
  colorTop: string,
  colorBottom: string,
): void {
  px(ctx, 0, y, SCENE_WIDTH, 1, colorTop);
  for (let x = 0; x < SCENE_WIDTH; x += 2) {
    px(ctx, x, y, 1, 1, colorBottom);
  }
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  topColor: string,
  bottomColor: string,
): void {
  const wrapW = SCENE_WIDTH + 48;
  const cx = ((Math.floor(x) % wrapW) + wrapW) % wrapW - 32;
  const w = Math.round(16 * scale);
  px(ctx, cx + 2, y + 2, w, 3, bottomColor);
  px(ctx, cx + 1, y + 1, w - 2, 2, topColor);
  px(ctx, cx + Math.round(w * 0.25), y - 1, Math.round(w * 0.5), 2, topColor);
}

function drawBirds(ctx: CanvasRenderingContext2D, frame: number, skyMode: SkyMode): void {
  if (skyMode === 'martial') return;
  const baseX = ((frame * 2) % (SCENE_WIDTH + 60)) - 30;
  const flock = [
    [0, 0],
    [7, -3],
    [13, 1],
    [19, -2],
  ];
  const flap = frame % 4 < 2;
  const color = skyMode === 'golden' ? PAL.brownDark : PAL.slateDark;
  for (const [dx, dy] of flock) {
    const bx = baseX + dx;
    const by = 22 + dy + (flap ? 0 : 1);
    px(ctx, bx, by, 1, 1, color);
    px(ctx, bx + 2, by, 1, 1, color);
    px(ctx, bx + 1, by + (flap ? 1 : -1), 1, 1, color);
  }
}

function drawDiplomaticFlight(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  if (!visuals.diplomaticFlightActive) return;
  const jetX = ((frame * 4) % (SCENE_WIDTH + 80)) - 40;
  const jetY = 16;

  // Contrail (vệt trắng sau chuyên cơ)
  for (let i = 1; i <= 14; i++) {
    const cx = jetX - i * 3;
    if (cx >= 0 && cx < SCENE_WIDTH && i % 2 === 0) {
      px(ctx, cx, jetY + 1, 2, 1, i < 6 ? PAL.white : PAL.steelLight);
    }
  }
  // Aircraft body
  px(ctx, jetX, jetY + 1, 9, 2, PAL.white);
  px(ctx, jetX + 7, jetY + 1, 3, 1, PAL.seaMid);
  px(ctx, jetX + 3, jetY - 1, 2, 2, visuals.flagColors[0]); // Tail fin
  px(ctx, jetX + 4, jetY + 2, 3, 1, PAL.steel); // Wing
}

function drawFireworks(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  if (!(visuals.prestigeTier === 4 && visuals.skyMode === 'golden')) return;
  const bursts = [
    { x: 96, y: 18, phase: 0, color: PAL.sunGold },
    { x: 248, y: 14, phase: 3, color: PAL.cyan },
    { x: 176, y: 12, phase: 5, color: PAL.red },
  ];
  for (const b of bursts) {
    const step = (frame + b.phase) % 8;
    if (step < 5) {
      const r = step + 1;
      px(ctx, b.x, b.y, 1, 1, PAL.white);
      px(ctx, b.x - r, b.y, 1, 1, b.color);
      px(ctx, b.x + r, b.y, 1, 1, b.color);
      px(ctx, b.x, b.y - r, 1, 1, b.color);
      px(ctx, b.x, b.y + r, 1, 1, b.color);
      if (step >= 2) {
        const d = Math.max(1, r - 1);
        px(ctx, b.x - d, b.y - d, 1, 1, PAL.cream);
        px(ctx, b.x + d, b.y - d, 1, 1, PAL.cream);
        px(ctx, b.x - d, b.y + d, 1, 1, PAL.cream);
        px(ctx, b.x + d, b.y + d, 1, 1, PAL.cream);
      }
    }
  }
}

function drawSkyAndParallax(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  const bands = SKY_GRADIENTS[visuals.skyMode];
  const bandHeights = [13, 13, 13, 13, 13, 13]; // Total 78px (0..77)
  let curY = 0;
  bands.forEach((col, i) => {
    const h = bandHeights[i];
    px(ctx, 0, curY, SCENE_WIDTH, h, col);
    if (i < bands.length - 1) {
      drawDitherBand(ctx, curY + h - 1, col, bands[i + 1]);
    }
    curY += h;
  });

  // Stars (martial night sky)
  if (visuals.skyMode === 'martial') {
    const stars = [
      [14, 6], [38, 12], [66, 4], [92, 16], [128, 8], [156, 14],
      [194, 5], [224, 11], [262, 7], [298, 15], [336, 9], [348, 19],
    ];
    stars.forEach(([sx, sy], idx) => {
      const twinkle = (frame + idx) % 6 < 4;
      px(ctx, sx, sy, 1, 1, twinkle ? PAL.white : PAL.steel);
    });
    // Crescent moon
    px(ctx, 314, 10, 8, 8, PAL.cream);
    px(ctx, 316, 10, 6, 6, bands[0]);
    // Searchlight beams
    const offset = (frame % 10) - 5;
    for (let i = 0; i < 24; i++) {
      px(ctx, 138 + Math.floor((offset * i) / 7), 62 - i * 2, 3, 2, 'rgba(148, 163, 184, 0.25)');
    }
  } else if (visuals.skyMode === 'golden') {
    // Warm sun + halo + sunbeams
    const sunX = 312;
    const sunY = 14;
    px(ctx, sunX - 3, sunY - 3, 16, 16, 'rgba(253, 224, 71, 0.25)');
    px(ctx, sunX, sunY, 10, 10, PAL.sunGold);
    px(ctx, sunX + 2, sunY - 2, 6, 14, PAL.sunGold);
    px(ctx, sunX - 2, sunY + 2, 14, 6, PAL.sunGold);
    px(ctx, sunX + 2, sunY + 2, 6, 6, PAL.cream);
    // Diagonal sunbeams
    for (let ray = 0; ray < 18; ray++) {
      if ((ray + frame) % 3 !== 0) {
        px(ctx, sunX - ray * 2, sunY + 12 + ray, 2, 1, 'rgba(254, 240, 138, 0.35)');
        px(ctx, sunX + 10 + ray, sunY + 12 + ray, 2, 1, 'rgba(254, 240, 138, 0.35)');
      }
    }
  } else if (visuals.skyMode === 'clear') {
    const sunX = 314;
    const sunY = 12;
    px(ctx, sunX, sunY, 9, 9, PAL.sunGold);
    px(ctx, sunX + 2, sunY - 1, 5, 11, PAL.sunGold);
    px(ctx, sunX + 2, sunY + 2, 5, 5, PAL.cream);
  }

  // Multi-layered clouds
  const cloudTop =
    visuals.skyMode === 'smog'
      ? '#78716c'
      : visuals.skyMode === 'martial'
        ? '#475569'
        : visuals.skyMode === 'golden'
          ? '#fef3c7'
          : PAL.white;
  const cloudBot =
    visuals.skyMode === 'smog'
      ? '#57534e'
      : visuals.skyMode === 'martial'
        ? '#334155'
        : visuals.skyMode === 'golden'
          ? '#fcd34d'
          : PAL.steelLight;

  drawCloud(ctx, 20 + frame * 0.4, 14, 1.2, cloudTop, cloudBot);
  drawCloud(ctx, 110 + frame * 0.25, 22, 0.9, cloudTop, cloudBot);
  drawCloud(ctx, 210 + frame * 0.5, 11, 1.4, cloudTop, cloudBot);
  drawCloud(ctx, 286 + frame * 0.35, 24, 1.0, cloudTop, cloudBot);

  drawBirds(ctx, frame, visuals.skyMode);
  drawDiplomaticFlight(ctx, visuals, frame);
  drawFireworks(ctx, visuals, frame);

  // Parallax Layer 1: Distant mountains with snow/cloud caps (y=46..78)
  const farPeaks = [
    [0, 56, 48, false],
    [36, 46, 56, true],
    [82, 54, 44, false],
    [118, 44, 58, true],
    [168, 52, 46, false],
    [206, 47, 54, true],
    [252, 58, 42, false],
  ] as const;
  for (const [mx, my, mw, hasSnow] of farPeaks) {
    const height = 78 - my;
    for (let row = 0; row < height; row++) {
      const span = Math.min(mw, Math.floor((row * mw) / height) + 4);
      const startX = mx + Math.floor((mw - span) / 2);
      const half = Math.floor(span / 2);
      px(ctx, startX, my + row, half, 1, PAL.mountainFarLit);
      px(ctx, startX + half, my + row, span - half, 1, PAL.mountainPurple);
      if (hasSnow && row < 6 && visuals.skyMode !== 'smog') {
        px(ctx, startX + 1, my + row, Math.max(1, span - 2), 1, PAL.snow);
      }
    }
  }

  // Parallax Layer 2: Midground dark-green hills (y=64..78)
  const midHills = [
    [0, 68, 62],
    [50, 64, 70],
    [112, 66, 66],
    [172, 65, 68],
    [228, 70, 48],
  ];
  for (const [hx, hy, hw] of midHills) {
    const h = 78 - hy;
    for (let row = 0; row < h; row++) {
      const span = Math.min(hw, Math.floor((row * hw) / h) + 10);
      const sx = hx + Math.floor((hw - span) / 2);
      px(ctx, sx, hy + row, Math.floor(span * 0.55), 1, PAL.hillMidLit);
      px(ctx, sx + Math.floor(span * 0.55), hy + row, Math.ceil(span * 0.45), 1, PAL.hillMid);
    }
  }
}

function drawLandAndSeaBase(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  // Bay water behind harbor & bridge (x=246..360, y=78..96)
  px(ctx, 246, 78, 114, 18, PAL.seaMid);
  px(ctx, 246, 78, 114, 3, PAL.seaLight);

  // Foreground sea (y=96..120)
  px(ctx, 0, 96, SCENE_WIDTH, 8, PAL.seaMid);
  px(ctx, 0, 104, SCENE_WIDTH, 8, PAL.seaDeep);
  px(ctx, 0, 112, SCENE_WIDTH, 8, PAL.seaAbyss);

  // Main landmass (x=0..246, y=78..96) with 3-tone shading
  px(ctx, 0, 78, 246, 3, PAL.green);
  px(ctx, 0, 78, 246, 1, PAL.greenLight);
  px(ctx, 0, 81, 246, 13, PAL.greenDark);
  // Coastal avenue strip
  px(ctx, 0, 82, 246, 2, PAL.slate);
  // Sandy embankment
  px(ctx, 0, 94, 246, 2, PAL.sand);

  // Harbor quay (x=246..278, y=80..96)
  if (visuals.prestigeTier === 1 && !visuals.hasMegaPort) {
    // Wooden pier (Bến gỗ cho Quốc gia Non trẻ)
    px(ctx, 246, 82, 24, 3, PAL.brown);
    px(ctx, 246, 82, 24, 1, PAL.tan);
    for (let pxX = 248; pxX <= 266; pxX += 6) {
      px(ctx, pxX, 85, 2, 11, PAL.brownDark);
    }
  } else {
    // Concrete/stone harbor quay
    px(ctx, 246, 80, 30, 16, PAL.slateDark);
    px(ctx, 246, 80, 26, 16, PAL.slate);
    px(ctx, 246, 80, 30, 2, PAL.steelLight);
  }

  // Blinking lighthouse at harbor edge (x=248, y=64..80)
  px(ctx, 248, 66, 4, 14, PAL.white);
  px(ctx, 250, 66, 2, 14, PAL.steelLight);
  px(ctx, 248, 70, 4, 2, PAL.red);
  px(ctx, 248, 75, 4, 2, PAL.red);
  px(ctx, 247, 64, 6, 2, PAL.ink);
  const beaconOn = frame % 6 < 3;
  px(ctx, 249, 63, 2, 2, beaconOn ? PAL.sunGold : PAL.amber);
  if (beaconOn) {
    px(ctx, 253, 62, 6, 1, 'rgba(253, 224, 71, 0.5)');
  }
}

function drawWaterReflections(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  // Shimmering wave highlights across the sea
  for (let wx = 4; wx < SCENE_WIDTH; wx += 18) {
    const shift = (frame + Math.floor(wx / 9)) % 4 < 2 ? 0 : 2;
    px(ctx, wx + shift, 99, 5, 1, PAL.seaLight);
    px(ctx, wx + 6 - shift, 108, 6, 1, PAL.seaMid);
  }

  // Helper for horizontal oscillating reflection streaks
  const reflectColumn = (
    x: number,
    w: number,
    startY: number,
    rows: number,
    colorA: string,
    colorB?: string,
  ) => {
    for (let r = 0; r < rows; r++) {
      const waveOffset = Math.round(Math.sin((frame + r) * 0.9) * 1.5);
      const shrink = Math.floor(r / 2);
      const rw = Math.max(2, w - shrink);
      const col = colorB && r % 2 === 1 ? colorB : colorA;
      px(ctx, x + waveOffset + Math.floor(shrink / 2), startY + r * 2, rw, 1, col);
    }
  };

  // Sun / Moon reflection on sea
  if (visuals.skyMode === 'golden' || visuals.skyMode === 'clear') {
    reflectColumn(306, 14, 97, 8, PAL.sunGold, PAL.amber);
  } else if (visuals.skyMode === 'martial') {
    reflectColumn(312, 8, 97, 6, PAL.steelLight, PAL.slate);
  }

  // Capitol reflection
  reflectColumn(126, 20, 97, 6, PAL.cream, PAL.sunGold);

  // Skyscrapers & Iconic Tower reflections
  if (visuals.skyscraperCount > 0 || visuals.prestigeTier === 4) {
    reflectColumn(172, 12, 97, 7, PAL.amber, PAL.seaLight);
    if (visuals.skyscraperCount >= 3 || visuals.prestigeTier === 4) {
      reflectColumn(196, 14, 97, 9, visuals.prestigeTier === 4 ? PAL.cyan : PAL.sunGold, PAL.white);
    }
  }

  // Cable-stayed bridge reflection (Tier 3+)
  if (visuals.prestigeTier >= 3) {
    reflectColumn(294, 6, 86, 5, PAL.white, PAL.sunGold);
    reflectColumn(334, 6, 86, 5, PAL.white, PAL.sunGold);
  }
}

function drawEnergyZone(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  if (visuals.energyType === 'renewable') {
    const xs = [12, 28, 44];
    xs.forEach((tx, idx) => {
      px(ctx, tx, 56, 2, 22, PAL.white);
      px(ctx, tx + 1, 56, 1, 22, PAL.steelLight);
      px(ctx, tx - 1, 76, 4, 2, PAL.slate);
      const phase = (frame + idx) % 4;
      const hubX = tx;
      const hubY = 56;
      px(ctx, hubX, hubY, 2, 2, PAL.ink);
      if (phase === 0 || phase === 2) {
        px(ctx, hubX, hubY - 8, 1, 8, PAL.white);
        px(ctx, hubX, hubY + 2, 1, 8, PAL.white);
        px(ctx, hubX - 7, hubY, 7, 1, PAL.white);
        px(ctx, hubX + 2, hubY, 7, 1, PAL.white);
      } else {
        for (let d = 1; d <= 6; d++) {
          px(ctx, hubX - d, hubY - d, 1, 1, PAL.white);
          px(ctx, hubX + d, hubY + d, 1, 1, PAL.white);
          px(ctx, hubX + d, hubY - d, 1, 1, PAL.white);
          px(ctx, hubX - d, hubY + d, 1, 1, PAL.white);
        }
      }
    });
    // Solar panels with highlight
    px(ctx, 6, 72, 16, 6, PAL.seaAbyss);
    px(ctx, 7, 73, 6, 4, PAL.seaMid);
    px(ctx, 14, 73, 6, 4, PAL.seaLight);
  } else if (visuals.energyType === 'nuclear') {
    for (const tx of [10, 32]) {
      px(ctx, tx + 2, 54, 10, 24, PAL.steel);
      px(ctx, tx + 8, 54, 4, 24, PAL.slate); // Shadow side
      px(ctx, tx, 66, 14, 12, PAL.steel);
      px(ctx, tx + 10, 66, 4, 12, PAL.slate);
      px(ctx, tx + 2, 54, 10, 2, PAL.white);
      const sy = 50 - (frame % 4) * 2;
      px(ctx, tx + 3, sy, 6, 3, PAL.white);
      px(ctx, tx + 5, sy - 4, 5, 2, PAL.cream);
    }
  } else {
    px(ctx, 8, 64, 34, 14, PAL.slateDark);
    px(ctx, 32, 64, 10, 14, PAL.ink); // 3D shadow
    px(ctx, 12, 50, 5, 14, PAL.slate);
    px(ctx, 25, 48, 5, 16, PAL.slate);
    px(ctx, 12, 50, 5, 2, PAL.red);
    px(ctx, 25, 48, 5, 2, PAL.red);
    const s1 = frame % 5;
    px(ctx, 13 + s1, 46 - s1 * 2, 5, 3, PAL.mountainFar);
    px(ctx, 26 + s1, 44 - s1 * 2, 6, 3, PAL.slate);
  }
}

function drawHousingDistrict(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  const baseX = 58;
  if (visuals.housingTier === 'slum') {
    const huts = [
      [0, 71, 9, 7, PAL.brown],
      [10, 70, 10, 8, PAL.slate],
      [21, 72, 9, 6, PAL.brown],
      [31, 69, 10, 9, PAL.slateDark],
    ] as const;
    for (const [dx, y, w, h, col] of huts) {
      px(ctx, baseX + dx, y, w, h, col);
      px(ctx, baseX + dx + w - 2, y, 2, h, PAL.ink);
      px(ctx, baseX + dx - 1, y, w + 2, 1, PAL.tan);
      px(ctx, baseX + dx + 2, y + 2, 2, 2, PAL.amber);
    }
  } else if (visuals.housingTier === 'modern') {
    const blocks = [
      [0, 58, 12, 20, PAL.cream, PAL.creamShadow],
      [14, 52, 13, 26, PAL.white, PAL.steelLight],
      [29, 60, 12, 18, PAL.cream, PAL.creamShadow],
    ] as const;
    for (const [dx, y, w, h, col, shadow] of blocks) {
      px(ctx, baseX + dx, y, w, h, col);
      px(ctx, baseX + dx + w - 3, y, 3, h, shadow);
      px(ctx, baseX + dx, y, w, 2, PAL.emerald);
      for (let wy = y + 4; wy < 75; wy += 4) {
        px(ctx, baseX + dx + 2, wy, 2, 2, PAL.seaLight);
        px(
          ctx,
          baseX + dx + 6,
          wy,
          2,
          2,
          (frame + wy) % 5 === 0 ? PAL.sunGold : PAL.seaMid,
        );
      }
    }
  } else {
    const houses = [
      [0, 66, 12, 12, PAL.cream, PAL.creamShadow],
      [14, 64, 12, 14, PAL.sand, PAL.tan],
      [28, 67, 12, 11, PAL.cream, PAL.creamShadow],
    ] as const;
    for (const [dx, y, w, h, col, shadow] of houses) {
      px(ctx, baseX + dx, y, w, h, col);
      px(ctx, baseX + dx + w - 3, y, 3, h, shadow);
      px(ctx, baseX + dx - 1, y - 2, w + 2, 2, PAL.crimson);
      px(ctx, baseX + dx + 2, y + 3, 2, 2, PAL.sunGold);
      px(ctx, baseX + dx + 6, y + 3, 2, 2, PAL.sunGold);
    }
  }
}

function drawFlag(
  ctx: CanvasRenderingContext2D,
  poleX: number,
  topY: number,
  colors: [string, string, string],
  layout: NationVisualState['flagLayout'],
  frame: number,
): void {
  px(ctx, poleX, topY, 1, 18, PAL.white);
  const [c0, c1, c2] = colors;
  const wave = frame % 4 < 2 ? 0 : 1;

  for (let col = 0; col < 13; col++) {
    const dy = col >= 4 && col < 9 ? wave : col >= 9 ? (wave === 0 ? 1 : 0) : 0;
    const fx = poleX + 1 + col;
    const fy = topY + 1 + dy;
    if (layout === 'vertical') {
      const stripe = col < 4 ? c0 : col < 9 ? c1 : c2;
      px(ctx, fx, fy, 1, 7, stripe);
    } else if (layout === 'canton') {
      if (col < 5) {
        px(ctx, fx, fy, 1, 4, c2);
        px(ctx, fx, fy + 4, 1, 3, c1);
      } else {
        px(ctx, fx, fy, 1, 2, c0);
        px(ctx, fx, fy + 2, 1, 2, c1);
        px(ctx, fx, fy + 4, 1, 3, c0);
      }
    } else {
      px(ctx, fx, fy, 1, 2, c0);
      px(ctx, fx, fy + 2, 1, 3, c1);
      px(ctx, fx, fy + 5, 1, 2, c2);
    }
  }
}

function drawCapitolAndPartners(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  const cx = 114;

  if (visuals.prestigeTier === 1) {
    // Tier 1: Phủ Nguyên thủ nhỏ khiêm tốn (Quốc gia Non trẻ)
    px(ctx, cx + 6, 66, 26, 12, PAL.cream);
    px(ctx, cx + 26, 66, 6, 12, PAL.creamShadow);
    px(ctx, cx + 4, 63, 30, 3, PAL.brown);
    px(ctx, cx + 10, 68, 2, 10, PAL.slate);
    px(ctx, cx + 26, 68, 2, 10, PAL.slate);
    px(ctx, cx + 17, 71, 4, 7, PAL.brownDark);
    drawFlag(ctx, cx + 19, 45, visuals.flagColors, visuals.flagLayout, frame);
  } else {
    // Tier 2+: Phủ Nguyên thủ cột trắng mái vòm (3-tone shading)
    px(ctx, cx, 62, 38, 16, PAL.cream);
    px(ctx, cx + 31, 62, 7, 16, PAL.creamShadow); // 3D shadow
    px(ctx, cx + 8, 55, 22, 7, PAL.white);
    px(ctx, cx + 25, 55, 5, 7, PAL.steelLight);
    // Dome
    px(ctx, cx + 13, 49, 12, 6, PAL.steel);
    px(ctx, cx + 15, 47, 8, 2, PAL.steelLight);
    px(ctx, cx + 18, 45, 2, 2, PAL.sunGold);
    // White neoclassical pillars
    for (let i = 0; i < 6; i++) {
      px(ctx, cx + 3 + i * 6, 64, 2, 14, PAL.white);
      px(ctx, cx + 4 + i * 6, 64, 1, 14, PAL.steelLight);
    }
    px(ctx, cx + 17, 70, 4, 8, PAL.brown);
    drawFlag(ctx, cx + 19, 27, visuals.flagColors, visuals.flagLayout, frame);
  }

  // Partner flags along boulevard (0..4 flags)
  const flagPositions = [108, 155, 103, 160];
  for (let i = 0; i < visuals.partnerFlagCount; i++) {
    const fx = flagPositions[i];
    const [p0, p1] = PARTNER_FLAG_COLORS[i % PARTNER_FLAG_COLORS.length];
    const wave = (frame + i) % 4 < 2 ? 0 : 1;
    px(ctx, fx, 68, 1, 10, PAL.steelLight);
    px(ctx, fx + 1, 68 + wave, 4, 2, p0);
    px(ctx, fx + 1, 70 + wave, 4, 2, p1);
  }
}

function drawSkyscrapersAndTier4(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  const towers = [
    { x: 168, w: 11, h: 28, color: PAL.slateDark, shade: PAL.ink },
    { x: 181, w: 12, h: 38, color: PAL.seaDeep, shade: PAL.seaAbyss },
    { x: 195, w: 10, h: 32, color: PAL.slate, shade: PAL.slateDark },
    { x: 207, w: 12, h: 42, color: PAL.seaMid, shade: PAL.seaDeep },
    { x: 221, w: 11, h: 30, color: PAL.slateDark, shade: PAL.ink },
  ];

  for (let i = 0; i < visuals.skyscraperCount; i++) {
    const t = towers[i];
    const topY = 78 - t.h;
    px(ctx, t.x, topY, t.w, t.h, t.color);
    px(ctx, t.x + t.w - 3, topY, 3, t.h, t.shade); // 3D shadow edge
    px(ctx, t.x, topY, t.w, 1, PAL.steelLight); // Roof highlight
    px(ctx, t.x + Math.floor(t.w / 2), topY - 5, 1, 5, PAL.steel);
    if (frame % 6 < 3) {
      px(ctx, t.x + Math.floor(t.w / 2), topY - 6, 1, 1, PAL.red);
    }
    for (let wy = topY + 3; wy < 75; wy += 4) {
      for (let wx = t.x + 2; wx < t.x + t.w - 3; wx += 3) {
        const lit = (wx + wy + Math.floor(frame / 2)) % 4 !== 0;
        px(ctx, wx, wy, 2, 2, lit ? PAL.sunGold : PAL.ink);
      }
    }
  }

  // Silicon Hub (Tổ hợp Bán dẫn)
  if (visuals.hasSiliconHub) {
    const sx = 172;
    const sy = 64;
    px(ctx, sx, sy, 26, 14, PAL.ink);
    px(ctx, sx + 2, sy + 2, 22, 10, PAL.seaDeep);
    const pulse = frame % 4 < 2 ? PAL.cyan : PAL.seaLight;
    px(ctx, sx + 4, sy + 4, 18, 2, pulse);
    px(ctx, sx + 6, sy + 8, 14, 1, PAL.emerald);
    px(ctx, sx + 12, sy - 4, 2, 4, pulse);
  }

  // Tier 4 (Siêu cường Toàn cầu): Tháp Biểu tượng Quốc gia & Trạm Ăng-ten Vệ tinh
  if (visuals.prestigeTier === 4) {
    // Glowing National Iconic Spire at x=198
    const ix = 198;
    px(ctx, ix + 2, 34, 6, 44, PAL.steelLight);
    px(ctx, ix + 6, 34, 2, 44, PAL.slate);
    // Observation deck
    px(ctx, ix - 1, 40, 12, 4, PAL.seaDeep);
    px(ctx, ix, 41, 10, 2, frame % 4 < 2 ? PAL.cyan : PAL.sunGold);
    // Needle spire
    px(ctx, ix + 4, 22, 2, 12, PAL.white);
    px(ctx, ix + 4, 20, 2, 2, frame % 2 === 0 ? PAL.cyan : PAL.white);

    // Satellite Dish & Radar Array at x=233
    px(ctx, 234, 66, 10, 12, PAL.slateDark);
    px(ctx, 236, 68, 6, 4, PAL.cyan);
    px(ctx, 237, 60, 4, 6, PAL.steelLight);
    px(ctx, 235, 58, 7, 3, PAL.white);
    if (frame % 4 < 2) {
      px(ctx, 238, 55, 2, 2, PAL.cyan);
    }
  }
}

function drawRailBridgeAndFleet(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  // High-Speed Rail
  if (visuals.hasHighSpeedRail) {
    px(ctx, 0, 85, 246, 2, PAL.steelLight);
    px(ctx, 0, 87, 246, 1, PAL.slate);
    for (let pxX = 10; pxX < 242; pxX += 22) {
      px(ctx, pxX, 88, 2, 8, PAL.slate);
    }
    const trainX = ((frame * 7) % 270) - 28;
    if (trainX > -28 && trainX < 246) {
      px(ctx, trainX, 82, 26, 3, PAL.white);
      px(ctx, trainX + 24, 83, 3, 2, PAL.cyan);
      px(ctx, trainX + 2, 83, 20, 1, PAL.seaMid);
    }
  }

  // Mega Port Cranes & Container Ship
  if (visuals.hasMegaPort || visuals.prestigeTier >= 2) {
    px(ctx, 256, 64, 2, 16, PAL.red);
    px(ctx, 252, 64, 14, 2, PAL.red);
    if (visuals.hasMegaPort || visuals.prestigeTier >= 3) {
      px(ctx, 268, 66, 2, 14, PAL.amber);
      px(ctx, 264, 66, 12, 2, PAL.amber);
    }

    // Large container ship (Tier 3+ or MegaPort)
    const bob = frame % 4 < 2 ? 0 : 1;
    const shipX = 282;
    const shipY = 82 + bob;
    px(ctx, shipX, shipY + 5, 32, 4, PAL.crimson);
    px(ctx, shipX + 2, shipY + 2, 7, 3, PAL.emerald);
    px(ctx, shipX + 10, shipY + 2, 7, 3, PAL.amber);
    px(ctx, shipX + 18, shipY + 2, 6, 3, PAL.seaMid);
    px(ctx, shipX + 25, shipY - 2, 5, 7, PAL.white);
  }

  // Tier 3+: Cable-stayed bridge across bay (x=276..358, y=54..80)
  if (visuals.prestigeTier >= 3) {
    // Bridge deck
    px(ctx, 276, 76, 84, 2, PAL.steelLight);
    px(ctx, 276, 78, 84, 1, PAL.slate);
    // Two A-frame pylons
    for (const pylonX of [296, 336]) {
      px(ctx, pylonX, 54, 3, 28, PAL.white);
      px(ctx, pylonX + 2, 54, 1, 28, PAL.steel);
      // Stay cables
      for (let c = 1; c <= 14; c += 3) {
        px(ctx, pylonX - c, 56 + c, 1, 1, PAL.steelLight);
        px(ctx, pylonX + 3 + c, 56 + c, 1, 1, PAL.steelLight);
      }
      if (frame % 6 < 3) {
        px(ctx, pylonX + 1, 53, 1, 1, PAL.red);
      }
    }
    // Moving bridge traffic lights
    const carX = 278 + ((frame * 3) % 78);
    px(ctx, carX, 75, 3, 1, PAL.sunGold);
  }

  // Tier 4: Modern EEZ Coast Guard / Patrol Vessel on foreground sea
  if (visuals.prestigeTier === 4) {
    const patrolX = 250 + ((frame * 2) % 90);
    const patrolY = 104 + (frame % 4 < 2 ? 0 : 1);
    px(ctx, patrolX, patrolY + 3, 24, 3, PAL.steelLight);
    px(ctx, patrolX + 2, patrolY + 5, 20, 1, PAL.slate);
    px(ctx, patrolX + 8, patrolY, 8, 3, PAL.white);
    px(ctx, patrolX + 11, patrolY - 3, 1, 3, PAL.steel);
    px(ctx, patrolX - 4, patrolY + 5, 4, 1, PAL.seaFoam); // Wake
  }
}

function drawUnrestOverlay(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  if (!visuals.unrestVisual) return;
  const flash = frame % 4 < 2 ? PAL.red : PAL.amber;
  px(ctx, 110, 75, 2, 3, flash);
  px(ctx, 152, 75, 2, 3, flash);
  for (let i = 0; i < 6; i++) {
    const pxX = 118 + i * 5 + (frame % 2);
    px(ctx, pxX, 75, 2, 3, PAL.ink);
    if (i % 2 === 0) {
      px(ctx, pxX, 72, 3, 2, flash);
    }
  }
}

export function renderNationScene(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame = 0,
): void {
  ctx.imageSmoothingEnabled = false;
  drawSkyAndParallax(ctx, visuals, frame);
  drawLandAndSeaBase(ctx, visuals, frame);
  drawWaterReflections(ctx, visuals, frame);
  drawEnergyZone(ctx, visuals, frame);
  drawHousingDistrict(ctx, visuals, frame);
  drawCapitolAndPartners(ctx, visuals, frame);
  drawSkyscrapersAndTier4(ctx, visuals, frame);
  drawRailBridgeAndFleet(ctx, visuals, frame);
  drawUnrestOverlay(ctx, visuals, frame);
}

const FUTURE_LABEL: Record<string, string> = {
  GOLDEN_AGE: 'KỶ NGUYÊN HÓA RỒNG',
  STAGNATION: 'ỔN ĐỊNH TRONG BẪY TRUNG BÌNH',
  COLLAPSE: 'KHỦNG HOẢNG HẬU NHIỆM KỲ',
};

export function exportLegacyPostcardPng(
  state: GameState,
  legacyRecord?: LegacyRecord,
): string | null {
  if (typeof document === 'undefined') return null;

  const visuals = deriveNationVisuals(state);
  const record = legacyRecord ?? state.legacy ?? buildLegacyRecord(state);

  const sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = SCENE_WIDTH;
  sceneCanvas.height = SCENE_HEIGHT;
  const sceneCtx = sceneCanvas.getContext('2d');
  if (!sceneCtx) return null;
  renderNationScene(sceneCtx, visuals, 2);

  const postcard = document.createElement('canvas');
  postcard.width = 800;
  postcard.height = 520;
  const ctx = postcard.getContext('2d');
  if (!ctx) return null;

  // Classic parchment decree background
  ctx.fillStyle = '#f6efd9';
  ctx.fillRect(0, 0, 800, 520);

  // Double ornamental border
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 772, 492);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, 756, 476);

  // Header
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 13px serif';
  ctx.textAlign = 'center';
  ctx.fillText('BƯU THIẾP DI SẢN QUỐC GIA — SỬ KÝ 30 NĂM SAU', 400, 46);

  ctx.fillStyle = '#1e1b2e';
  ctx.font = 'bold 24px serif';
  ctx.fillText(state.setup.name.toUpperCase(), 400, 74);

  ctx.fillStyle = '#92400e';
  ctx.font = 'italic 15px serif';
  ctx.fillText(`Danh hiệu Sử học: ${record.archetypeName}`, 400, 96);

  // Pixel art frame (2x integer scale: 720x240 centered)
  const frameX = 40;
  const frameY = 110;
  ctx.fillStyle = '#181825';
  ctx.fillRect(frameX - 4, frameY - 4, 728, 248);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sceneCanvas, frameX, frameY, SCENE_WIDTH * 2, SCENE_HEIGHT * 2);

  // Prestige badge pill inside top-left of postcard scene
  const badgeText = `★ ${visuals.prestigeLabel} • ${visuals.strategicPartnerCount} Đối tác Chiến lược • ${visuals.unicornCount} Kỳ lân`;
  ctx.font = 'bold 11px sans-serif';
  const badgeW = Math.min(460, ctx.measureText(badgeText).width + 18);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.fillRect(frameX + 8, frameY + 8, badgeW, 20);
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'left';
  ctx.fillText(badgeText, frameX + 16, frameY + 22);

  // Metrics strip
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e1b2e';
  ctx.font = 'bold 13px sans-serif';
  const statsLine = `Kết cục: ${FUTURE_LABEL[record.futureOutcome] ?? record.futureOutcome}  •  GDP: ${formatBillion(state.macro.gdp)}  •  Kỳ lân: ${visuals.unicornCount}  •  Pháp quyền: ${Math.round(state.core.ruleOfLaw)}%`;
  ctx.fillText(statsLine, 42, 380);

  // Milestones
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 12px sans-serif';
  const milestoneText =
    visuals.unlockedMilestones.length > 0
      ? `Thành tựu nổi bật: ${visuals.unlockedMilestones.map((m) => m.label).join(' • ')}`
      : `Công trình hiện hữu: ${visuals.activeLandmarks.join(' • ')}`;
  ctx.fillText(milestoneText.slice(0, 102), 42, 406);

  // Textbook excerpt (wrapped to 2 lines)
  ctx.fillStyle = '#334155';
  ctx.font = 'italic 13px serif';
  const quote = `“${record.textbookExcerpt}”`;
  const words = quote.split(' ');
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    if ((line1 + ' ' + w).length <= 96 && !line2) {
      line1 = line1 ? `${line1} ${w}` : w;
    } else {
      line2 = line2 ? `${line2} ${w}` : w;
    }
  }
  ctx.fillText(line1, 42, 436);
  if (line2) {
    ctx.fillText(line2.slice(0, 100), 42, 456);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748b';
  ctx.font = '11px sans-serif';
  ctx.fillText(
    `Điểm Di sản: ${record.finalLegacyScore} • Năm ${state.calendar.year}`,
    756,
    486,
  );

  return postcard.toDataURL('image/png');
}

export function recordNationTimelapseWebm(
  canvas: HTMLCanvasElement,
  durationMs = 4000,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (
      typeof window === 'undefined' ||
      typeof MediaRecorder === 'undefined' ||
      typeof canvas.captureStream !== 'function'
    ) {
      reject(new Error('Trình duyệt hiện tại không hỗ trợ quay video WebM từ Canvas.'));
      return;
    }

    const mimeCandidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType =
      mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';

    try {
      const stream = canvas.captureStream(10);
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      recorder.onerror = () => {
        reject(new Error('Không thể ghi hình video kỷ niệm trên trình duyệt này.'));
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      };

      recorder.start(250);
      window.setTimeout(() => {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }, durationMs);
    } catch (err) {
      reject(err instanceof Error ? err : new Error('Lỗi khởi tạo MediaRecorder.'));
    }
  });
}
