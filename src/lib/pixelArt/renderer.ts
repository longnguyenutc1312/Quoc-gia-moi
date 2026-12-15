import type { GameState, LegacyRecord } from '@/types';
import { buildLegacyRecord } from '@/engine/legacy/archetypes';
import { formatBillion } from '@/lib/format';
import { deriveNationVisuals, type NationVisualState, type SkyMode } from './sceneState';

export const SCENE_WIDTH = 240;
export const SCENE_HEIGHT = 104;

// Bảng màu cổ điển hài hòa (22 màu)
const PAL = {
  ink: '#181825',
  slateDark: '#313244',
  slate: '#585b70',
  steel: '#9399b2',
  cream: '#f5f0e1',
  white: '#f8fafc',
  sunGold: '#facc15',
  amber: '#f59e0b',
  red: '#ef4444',
  crimson: '#991b1b',
  greenDark: '#166534',
  green: '#22c55e',
  emerald: '#10b981',
  seaDeep: '#1e3a8a',
  seaMid: '#2563eb',
  seaLight: '#60a5fa',
  cyan: '#22d3ee',
  brown: '#78350f',
  tan: '#d97706',
  sand: '#e2c792',
  mountainFar: '#475569',
  mountainNear: '#334155',
} as const;

const SKY_BANDS: Record<SkyMode, [string, string, string, string]> = {
  clear: ['#1d4ed8', '#3b82f6', '#60a5fa', '#bae6fd'],
  smog: ['#44403c', '#57534e', '#78716c', '#a8a29e'],
  martial: ['#0f172a', '#1e293b', '#334155', '#7f1d1d'],
  golden: ['#92400e', '#d97706', '#f59e0b', '#fde68a'],
};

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

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  const cx = ((Math.floor(x) % (SCENE_WIDTH + 32)) + SCENE_WIDTH + 32) % (SCENE_WIDTH + 32) - 24;
  px(ctx, cx + 2, y, 10, 3, color);
  px(ctx, cx, y + 2, 16, 3, color);
  px(ctx, cx + 4, y - 2, 6, 2, color);
}

function drawSkyAndSea(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  const bands = SKY_BANDS[visuals.skyMode];
  px(ctx, 0, 0, SCENE_WIDTH, 16, bands[0]);
  px(ctx, 0, 16, SCENE_WIDTH, 16, bands[1]);
  px(ctx, 0, 32, SCENE_WIDTH, 16, bands[2]);
  px(ctx, 0, 48, SCENE_WIDTH, 20, bands[3]);

  // Sun / Moon / Searchlight
  if (visuals.skyMode === 'golden') {
    px(ctx, 196, 10, 14, 14, PAL.sunGold);
    px(ctx, 198, 8, 10, 18, PAL.sunGold);
    px(ctx, 194, 12, 18, 10, PAL.sunGold);
    if (frame % 4 < 2) {
      px(ctx, 192, 15, 2, 2, PAL.cream);
      px(ctx, 212, 15, 2, 2, PAL.cream);
    }
  } else if (visuals.skyMode === 'clear') {
    px(ctx, 200, 10, 10, 10, PAL.sunGold);
    px(ctx, 202, 8, 6, 14, PAL.sunGold);
  } else if (visuals.skyMode === 'martial') {
    // Searchlight beam
    const offset = (frame % 8) - 4;
    for (let i = 0; i < 20; i++) {
      px(ctx, 110 + Math.floor((offset * i) / 6), 54 - i * 2, 3, 2, '#94a3b855');
    }
  }

  // Drifting clouds
  const cloudColor =
    visuals.skyMode === 'smog'
      ? '#78716c'
      : visuals.skyMode === 'martial'
        ? '#475569'
        : visuals.skyMode === 'golden'
          ? '#fef3c7'
          : PAL.white;
  drawCloud(ctx, 18 + frame * 0.6, 12, cloudColor);
  drawCloud(ctx, 96 + frame * 0.4, 20, cloudColor);
  drawCloud(ctx, 168 + frame * 0.5, 10, cloudColor);

  // Distant mountains
  const peaks = [
    [0, 56, 36],
    [28, 48, 42],
    [62, 54, 34],
    [90, 50, 40],
    [130, 55, 35],
    [164, 46, 44],
    [202, 52, 40],
  ];
  for (const [mx, my, mw] of peaks) {
    for (let row = 0; row < 68 - my; row++) {
      const span = Math.min(mw, Math.floor((row * mw) / (68 - my)) + 4);
      px(ctx, mx + Math.floor((mw - span) / 2), my + row, span, 1, PAL.mountainFar);
    }
  }

  // Sea strip (right & bottom foreground)
  px(ctx, 0, 88, SCENE_WIDTH, 16, PAL.seaDeep);
  px(ctx, 168, 72, 72, 16, PAL.seaMid);
  // Shimmering waves
  for (let wx = 4; wx < SCENE_WIDTH; wx += 14) {
    const shift = (frame + Math.floor(wx / 7)) % 4 < 2 ? 0 : 2;
    px(ctx, wx + shift, 92, 5, 1, PAL.seaLight);
    px(ctx, wx + 4 - shift, 98, 6, 1, PAL.seaLight);
  }
  for (let wx = 172; wx < SCENE_WIDTH - 4; wx += 12) {
    const shift = frame % 2;
    px(ctx, wx + shift, 77, 4, 1, PAL.seaLight);
    px(ctx, wx + 3 - shift, 83, 5, 1, PAL.seaLight);
  }

  // Main landmass & coastal embankment
  px(ctx, 0, 68, 174, 20, PAL.greenDark);
  px(ctx, 0, 68, 174, 3, PAL.green);
  px(ctx, 0, 86, 174, 2, PAL.sand);
  // Harbor quay
  px(ctx, 174, 72, 22, 16, PAL.slate);
  px(ctx, 174, 72, 22, 2, PAL.steel);
}

function drawEnergyZone(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  if (visuals.energyType === 'renewable') {
    // Wind turbines at x=12, 26, 40
    const xs = [12, 26, 40];
    xs.forEach((tx, idx) => {
      px(ctx, tx, 50, 2, 18, PAL.white);
      px(ctx, tx - 1, 66, 4, 2, PAL.steel);
      const phase = (frame + idx) % 4;
      const hubX = tx;
      const hubY = 50;
      px(ctx, hubX, hubY, 2, 2, PAL.ink);
      if (phase === 0 || phase === 2) {
        px(ctx, hubX, hubY - 7, 1, 7, PAL.white);
        px(ctx, hubX, hubY + 2, 1, 7, PAL.white);
        px(ctx, hubX - 6, hubY, 6, 1, PAL.white);
        px(ctx, hubX + 2, hubY, 6, 1, PAL.white);
      } else {
        for (let d = 1; d <= 5; d++) {
          px(ctx, hubX - d, hubY - d, 1, 1, PAL.white);
          px(ctx, hubX + d, hubY + d, 1, 1, PAL.white);
          px(ctx, hubX + d, hubY - d, 1, 1, PAL.white);
          px(ctx, hubX - d, hubY + d, 1, 1, PAL.white);
        }
      }
    });
    // Solar panels
    px(ctx, 6, 63, 12, 5, PAL.seaDeep);
    px(ctx, 7, 64, 4, 3, PAL.seaLight);
    px(ctx, 13, 64, 4, 3, PAL.seaLight);
  } else if (visuals.energyType === 'nuclear') {
    // Two cooling towers
    for (const tx of [10, 28]) {
      px(ctx, tx + 2, 48, 8, 20, PAL.steel);
      px(ctx, tx, 58, 12, 10, PAL.steel);
      px(ctx, tx + 2, 48, 8, 2, PAL.white);
      // Rising white steam
      const sy = 44 - (frame % 4) * 2;
      px(ctx, tx + 3, sy, 5, 3, PAL.white);
      px(ctx, tx + 5, sy - 4, 4, 2, PAL.cream);
    }
  } else {
    // Fossil power plant + smokestacks
    px(ctx, 8, 56, 26, 12, PAL.slateDark);
    px(ctx, 12, 44, 4, 12, PAL.slate);
    px(ctx, 22, 42, 4, 14, PAL.slate);
    px(ctx, 12, 44, 4, 2, PAL.red);
    px(ctx, 22, 42, 4, 2, PAL.red);
    // Dark smoke puffs
    const s1 = frame % 5;
    px(ctx, 13 + s1, 40 - s1 * 2, 4, 3, PAL.mountainFar);
    px(ctx, 23 + s1, 38 - s1 * 2, 5, 3, PAL.slate);
  }
}

function drawHousingDistrict(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  const baseX = 48;
  if (visuals.housingTier === 'slum') {
    const huts = [
      [0, 62, 7, 6, PAL.brown],
      [8, 61, 8, 7, PAL.slate],
      [17, 63, 7, 5, PAL.brown],
      [25, 60, 8, 8, PAL.slateDark],
    ] as const;
    for (const [dx, y, w, h, col] of huts) {
      px(ctx, baseX + dx, y, w, h, col);
      px(ctx, baseX + dx - 1, y, w + 2, 1, PAL.tan);
      px(ctx, baseX + dx + 2, y + 2, 2, 2, PAL.amber);
    }
  } else if (visuals.housingTier === 'modern') {
    const blocks = [
      [0, 52, 9, 16, PAL.cream],
      [11, 48, 10, 20, PAL.white],
      [23, 54, 9, 14, PAL.cream],
    ] as const;
    for (const [dx, y, w, h, col] of blocks) {
      px(ctx, baseX + dx, y, w, h, col);
      px(ctx, baseX + dx, y, w, 2, PAL.emerald);
      for (let wy = y + 4; wy < 66; wy += 4) {
        px(ctx, baseX + dx + 2, wy, 2, 2, PAL.seaLight);
        px(ctx, baseX + dx + 5, wy, 2, 2, (frame + wy) % 5 === 0 ? PAL.sunGold : PAL.seaLight);
      }
    }
  } else {
    const houses = [
      [0, 58, 9, 10, PAL.cream],
      [11, 56, 9, 12, PAL.sand],
      [22, 59, 9, 9, PAL.cream],
    ] as const;
    for (const [dx, y, w, h, col] of houses) {
      px(ctx, baseX + dx, y, w, h, col);
      px(ctx, baseX + dx - 1, y - 2, w + 2, 2, PAL.crimson);
      px(ctx, baseX + dx + 2, y + 3, 2, 2, PAL.sunGold);
      px(ctx, baseX + dx + 5, y + 3, 2, 2, PAL.sunGold);
    }
  }
}

function drawCapitolAndFlag(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  // Capitol / Phủ Nguyên thủ at x=84..112
  const cx = 84;
  px(ctx, cx, 54, 28, 14, PAL.cream);
  px(ctx, cx + 6, 48, 16, 6, PAL.white);
  px(ctx, cx + 10, 43, 8, 5, PAL.steel); // Dome
  // Pillars
  for (let i = 0; i < 5; i++) {
    px(ctx, cx + 3 + i * 5, 56, 2, 12, PAL.slate);
  }
  px(ctx, cx + 12, 61, 4, 7, PAL.brown); // Main door

  // Flagpole & animated national flag
  const poleX = cx + 14;
  px(ctx, poleX, 27, 1, 16, PAL.white);
  const [c0, c1, c2] = visuals.flagColors;
  const wave = frame % 4 < 2 ? 0 : 1;

  for (let col = 0; col < 12; col++) {
    const dy = col >= 4 && col < 8 ? wave : col >= 8 ? (wave === 0 ? 1 : 0) : 0;
    const fx = poleX + 1 + col;
    const fy = 28 + dy;
    if (visuals.flagLayout === 'vertical') {
      const stripe = col < 4 ? c0 : col < 8 ? c1 : c2;
      px(ctx, fx, fy, 1, 7, stripe);
    } else if (visuals.flagLayout === 'canton') {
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

function drawSkyscrapersAndSilicon(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  const towers = [
    { x: 116, w: 9, h: 24, color: PAL.slateDark },
    { x: 127, w: 10, h: 32, color: PAL.seaDeep },
    { x: 139, w: 8, h: 28, color: PAL.slate },
    { x: 149, w: 10, h: 36, color: PAL.mountainNear },
    { x: 161, w: 9, h: 26, color: PAL.seaDeep },
  ];

  for (let i = 0; i < visuals.skyscraperCount; i++) {
    const t = towers[i];
    const topY = 68 - t.h;
    px(ctx, t.x, topY, t.w, t.h, t.color);
    px(ctx, t.x + Math.floor(t.w / 2), topY - 4, 1, 4, PAL.steel);
    if (frame % 6 < 3) {
      px(ctx, t.x + Math.floor(t.w / 2), topY - 5, 1, 1, PAL.red);
    }
    for (let wy = topY + 3; wy < 65; wy += 4) {
      for (let wx = t.x + 2; wx < t.x + t.w - 2; wx += 3) {
        const lit = (wx + wy + Math.floor(frame / 2)) % 4 !== 0;
        px(ctx, wx, wy, 2, 2, lit ? PAL.sunGold : PAL.ink);
      }
    }
  }

  // Silicon Hub (glowing semiconductor complex)
  if (visuals.hasSiliconHub) {
    const sx = 122;
    const sy = 56;
    px(ctx, sx, sy, 22, 12, PAL.ink);
    px(ctx, sx + 2, sy + 2, 18, 8, PAL.seaDeep);
    const pulse = frame % 4 < 2 ? PAL.cyan : PAL.seaLight;
    px(ctx, sx + 4, sy + 4, 14, 2, pulse);
    px(ctx, sx + 6, sy + 7, 10, 1, PAL.emerald);
    px(ctx, sx + 10, sy - 3, 2, 3, pulse);
  }
}

function drawRailAndPort(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  if (visuals.hasHighSpeedRail) {
    // Elevated viaduct along y=74
    px(ctx, 0, 74, 174, 2, PAL.steel);
    for (let pxX = 8; pxX < 170; pxX += 20) {
      px(ctx, pxX, 76, 2, 10, PAL.slate);
    }
    // Bullet train moving left-to-right
    const trainX = ((frame * 6) % 190) - 24;
    if (trainX > -24 && trainX < 174) {
      px(ctx, trainX, 71, 22, 3, PAL.white);
      px(ctx, trainX + 20, 72, 3, 2, PAL.cyan);
      px(ctx, trainX + 2, 72, 16, 1, PAL.seaMid);
    }
  }

  if (visuals.hasMegaPort) {
    // Container cranes at harbor (x=176..194)
    px(ctx, 178, 56, 2, 16, PAL.red);
    px(ctx, 174, 56, 14, 2, PAL.red);
    px(ctx, 188, 58, 2, 14, PAL.amber);
    px(ctx, 184, 58, 12, 2, PAL.amber);
    // Cargo ship bobbing on the sea
    const bob = frame % 4 < 2 ? 0 : 1;
    const shipX = 202;
    const shipY = 74 + bob;
    px(ctx, shipX, shipY + 4, 26, 4, PAL.crimson);
    px(ctx, shipX + 2, shipY + 1, 6, 3, PAL.emerald);
    px(ctx, shipX + 9, shipY + 1, 6, 3, PAL.amber);
    px(ctx, shipX + 17, shipY - 2, 5, 6, PAL.white);
  }
}

function drawUnrestOverlay(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame: number,
): void {
  if (!visuals.unrestVisual) return;
  const flash = frame % 4 < 2 ? PAL.red : PAL.amber;
  // Warning beacons & protest silhouettes in front of Capitol
  px(ctx, 80, 65, 2, 3, flash);
  px(ctx, 114, 65, 2, 3, flash);
  for (let i = 0; i < 6; i++) {
    const pxX = 86 + i * 4 + (frame % 2);
    px(ctx, pxX, 65, 2, 3, PAL.ink);
    if (i % 2 === 0) {
      px(ctx, pxX, 62, 3, 2, flash);
    }
  }
}

export function renderNationScene(
  ctx: CanvasRenderingContext2D,
  visuals: NationVisualState,
  frame = 0,
): void {
  ctx.imageSmoothingEnabled = false;
  drawSkyAndSea(ctx, visuals, frame);
  drawEnergyZone(ctx, visuals, frame);
  drawHousingDistrict(ctx, visuals, frame);
  drawCapitolAndFlag(ctx, visuals, frame);
  drawSkyscrapersAndSilicon(ctx, visuals, frame);
  drawRailAndPort(ctx, visuals, frame);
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
  postcard.width = 720;
  postcard.height = 480;
  const ctx = postcard.getContext('2d');
  if (!ctx) return null;

  // Classic parchment decree background
  ctx.fillStyle = '#f6efd9';
  ctx.fillRect(0, 0, 720, 480);

  // Double ornamental border
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 692, 452);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, 676, 436);

  // Header
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 13px serif';
  ctx.textAlign = 'center';
  ctx.fillText('BƯU THIẾP DI SẢN QUỐC GIA — SỬ KÝ 30 NĂM SAU', 360, 46);

  ctx.fillStyle = '#1e1b2e';
  ctx.font = 'bold 24px serif';
  ctx.fillText(state.setup.name.toUpperCase(), 360, 74);

  ctx.fillStyle = '#92400e';
  ctx.font = 'italic 15px serif';
  ctx.fillText(`Danh hiệu Sử học: ${record.archetypeName}`, 360, 96);

  // Pixel art frame (2x integer scale: 480x208 centered)
  const frameX = 120;
  const frameY = 112;
  ctx.fillStyle = '#181825';
  ctx.fillRect(frameX - 4, frameY - 4, 488, 216);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sceneCanvas, frameX, frameY, SCENE_WIDTH * 2, SCENE_HEIGHT * 2);

  // Metrics strip
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e1b2e';
  ctx.font = 'bold 13px sans-serif';
  const unicorns = state.industrial?.unicorns ?? 0;
  const statsLine = `Kết cục: ${FUTURE_LABEL[record.futureOutcome] ?? record.futureOutcome}  •  GDP: ${formatBillion(state.macro.gdp)}  •  Kỳ lân: ${unicorns}  •  Pháp quyền: ${Math.round(state.core.ruleOfLaw)}%`;
  ctx.fillText(statsLine, 42, 352);

  // Milestones
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 12px sans-serif';
  const milestoneText =
    visuals.unlockedMilestones.length > 0
      ? `Thành tựu nổi bật: ${visuals.unlockedMilestones.map((m) => m.label).join(' • ')}`
      : `Công trình hiện hữu: ${visuals.activeLandmarks.join(' • ')}`;
  ctx.fillText(milestoneText.slice(0, 95), 42, 378);

  // Textbook excerpt (wrapped to 2 lines)
  ctx.fillStyle = '#334155';
  ctx.font = 'italic 13px serif';
  const quote = `“${record.textbookExcerpt}”`;
  const words = quote.split(' ');
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    if ((line1 + ' ' + w).length <= 88 && !line2) {
      line1 = line1 ? `${line1} ${w}` : w;
    } else {
      line2 = line2 ? `${line2} ${w}` : w;
    }
  }
  ctx.fillText(line1, 42, 408);
  if (line2) {
    ctx.fillText(line2.slice(0, 92), 42, 428);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748b';
  ctx.font = '11px sans-serif';
  ctx.fillText(
    `Điểm Di sản: ${record.finalLegacyScore} • Năm ${state.calendar.year}`,
    676,
    448,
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
