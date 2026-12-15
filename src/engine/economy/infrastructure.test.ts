import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import {
  getInfraBuildTurns,
  startInfraProject,
  tickInfrastructure,
} from '@/engine/economy/infrastructure';
import { deriveNationVisuals } from '@/lib/pixelArt/sceneState';

describe('economy/infrastructure — PPP (BOT, BT, BOO & Đầu tư Công)', () => {
  const baseSetup = { ...NATION_PRESETS[0].setup, seed: 2026, randomizeWorld: false };

  it('vòng đời BOT: Build -> Operate (có tác dụng phụ thu phí) -> Transfer miễn phí (hết tác dụng phụ)', () => {
    let state = createInitialState(baseSetup);
    state.resources.treasury = 200;
    state.resources.politicalCapital = 50;

    // Khởi công Tuyến Cao tốc Xuyên quốc gia theo BOT (baseCost=42, BOT=15% -> 6.3 tỷ, buildTurns=3-1=2)
    const startRes = startInfraProject(state, 'northSouthExpressway', 'bot');
    expect(startRes.ok).toBe(true);
    state = startRes.state;
    expect(state.resources.treasury).toBeCloseTo(193.7, 1);

    let proj = state.economy.infraProjects?.find((p) => p.id === 'northSouthExpressway');
    expect(proj?.stage).toBe('building');
    expect(proj?.buildTurnsLeft).toBe(2);
    expect(proj?.operateTurnsLeft).toBe(12);

    // Quý 1 xây dựng -> còn 1 Quý
    let tick = tickInfrastructure(state);
    state = tick.state;
    expect(tick.gdpGrowthBonus).toBe(0);
    expect(state.economy.infraProjects?.[0].stage).toBe('building');
    expect(state.economy.infraProjects?.[0].buildTurnsLeft).toBe(1);

    // Quý 2 hoàn thành xây dựng -> chuyển sang operating
    tick = tickInfrastructure(state);
    state = tick.state;
    expect(state.economy.infraProjects?.[0].stage).toBe('operating');

    // Giai đoạn operating (12 Quý): có buff GDP và có tác dụng phụ thu phí (inflationDelta > 0, giảm hài lòng Trung lưu)
    const midBefore = state.factions.middleClass.approval;
    tick = tickInfrastructure(state);
    state = tick.state;
    expect(tick.gdpGrowthBonus).toBeCloseTo(0.35, 2);
    expect(tick.inflationDelta).toBeGreaterThan(0);
    expect(state.factions.middleClass.approval).toBeLessThan(midBefore);
    expect(state.economy.infraProjects?.[0].operateTurnsLeft).toBe(11);

    // Chạy hết 11 Quý thu phí còn lại -> chuyển sang transferred miễn phí
    for (let i = 0; i < 11; i++) {
      tick = tickInfrastructure(state);
      state = tick.state;
    }

    proj = state.economy.infraProjects?.find((p) => p.id === 'northSouthExpressway');
    expect(proj?.stage).toBe('transferred');
    expect(proj?.operateTurnsLeft).toBe(0);
    expect(state.log.some((l) => l.text.includes('bàn giao miễn phí công trình BOT'))).toBe(true);

    // Sau khi transferred: vẫn hưởng 100% buff GDP nhưng hết tác dụng phụ thu phí
    const midAfterTransfer = state.factions.middleClass.approval;
    tick = tickInfrastructure(state);
    state = tick.state;
    expect(tick.gdpGrowthBonus).toBeCloseTo(0.35, 2);
    expect(tick.inflationDelta).toBe(0);
    expect(state.factions.middleClass.approval).toBe(midAfterTransfer);
  });

  it('BT (Đổi đất lấy hạ tầng): tốn 0 tiền mặt, tăng housingMultiple (+0.8), stateCapture (+8) & Tài phiệt (+10)', () => {
    const state = createInitialState(baseSetup);
    state.resources.treasury = 100;
    state.resources.politicalCapital = 40;
    const prevHousing = state.demographics?.housingMultiple ?? 4.5;
    const prevCapture = state.bureaucracy.stateCapture ?? 20;
    const prevOligarchPower = state.factions.oligarchs.power;

    const res = startInfraProject(state, 'metroRail', 'bt');
    expect(res.ok).toBe(true);
    expect(res.state.resources.treasury).toBe(100);
    expect(res.state.demographics?.housingMultiple).toBeCloseTo(prevHousing + 0.8, 2);
    expect(res.state.bureaucracy.stateCapture).toBeCloseTo(prevCapture + 8, 1);
    expect(res.state.factions.oligarchs.power).toBeCloseTo(Math.min(100, prevOligarchPower + 10), 1);

    // Sau 4 Quý xây dựng, chuyển thẳng sang transferred (không qua thu phí BOT)
    let cur = res.state;
    for (let i = 0; i < 4; i++) {
      cur = tickInfrastructure(cur).state;
    }
    expect(cur.economy.infraProjects?.[0].stage).toBe('transferred');
  });

  it('BOO (Tư nhân Xây & Sở hữu): rơi vào privateOwned, hưởng 75% Buff và tăng nhẹ Gini', () => {
    let state = createInitialState(baseSetup);
    state.resources.treasury = 100;
    state.resources.politicalCapital = 40;
    const prevFdi = state.industrial?.fdiStock ?? 120;

    const res = startInfraProject(state, 'deepWaterPort', 'boo');
    expect(res.ok).toBe(true);
    state = res.state;
    expect(state.resources.treasury).toBe(100);
    expect(state.industrial?.fdiStock).toBeCloseTo(prevFdi + 6, 1);

    // buildTurns = 4 - 1 = 3 Quý
    for (let i = 0; i < 3; i++) {
      state = tickInfrastructure(state).state;
    }
    expect(state.economy.infraProjects?.[0].stage).toBe('privateOwned');

    const giniBefore = state.macro.gini ?? 35;
    const laborBefore = state.factions.labor.approval;
    const tick = tickInfrastructure(state);
    state = tick.state;
    // 75% của 0.30 = 0.225 (floating point -> round2 = 0.22)
    expect(tick.gdpGrowthBonus).toBeCloseTo(0.22, 2);
    expect(state.macro.gini).toBeGreaterThan(giniBefore);
    expect(state.factions.labor.approval).toBeLessThan(laborBefore);
  });

  it('Đầu tư Công 100% bị chậm thêm 1 Quý khi bộ máy dính tâm lý sợ sai', () => {
    const state = createInitialState(baseSetup);
    expect(getInfraBuildTurns(state, 'cleanGridHub', 'public')).toBe(2);
    state.hidden.chillingEffectTurns = 2;
    expect(getInfraBuildTurns(state, 'cleanGridHub', 'public')).toBe(3);
  });

  it('liên kết Pixel Art: deepWaterPort bật hasMegaPort, metroRail bật hasHighSpeedRail, cleanGridHub cộng điểm xanh', () => {
    const state = createInitialState(baseSetup);
    state.macro.gdp = 200;
    state.core.diplomacy = 40;
    state.policies.enacted = {};
    state.diplomacy.activeTreaties = [];
    state.diplomacy.organizations = {};
    for (const n of Object.values(state.diplomacy.nations)) n.tradeOpen = false;
    state.resourcesClimate = {
      resStock: 50,
      resExploit: 0.2,
      energyMix: 'renewable',
      energyDemand: 100,
      energySupply: 110,
      energyImport: 0,
      greenRatio: 45,
      climateRisk: 15,
      nuclearBuildTurnsLeft: 0,
    };

    const beforeVisuals = deriveNationVisuals(state);
    expect(beforeVisuals.hasMegaPort).toBe(false);
    expect(beforeVisuals.hasHighSpeedRail).toBe(false);
    expect(beforeVisuals.unlockedMilestones.some((m) => m.id === 'green_powerhouse')).toBe(false);

    state.economy.infraProjects = [
      {
        id: 'deepWaterPort',
        model: 'public',
        stage: 'transferred',
        startedTurn: 1,
        buildTurnsLeft: 0,
        totalBuildTurns: 4,
        operateTurnsLeft: 0,
        totalOperateTurns: 0,
      },
      {
        id: 'metroRail',
        model: 'bot',
        stage: 'operating',
        startedTurn: 1,
        buildTurnsLeft: 0,
        totalBuildTurns: 3,
        operateTurnsLeft: 10,
        totalOperateTurns: 11,
      },
      {
        id: 'cleanGridHub',
        model: 'public',
        stage: 'transferred',
        startedTurn: 1,
        buildTurnsLeft: 0,
        totalBuildTurns: 2,
        operateTurnsLeft: 0,
        totalOperateTurns: 0,
      },
    ];

    const afterVisuals = deriveNationVisuals(state);
    expect(afterVisuals.hasMegaPort).toBe(true);
    expect(afterVisuals.hasHighSpeedRail).toBe(true);
    expect(afterVisuals.unlockedMilestones.some((m) => m.id === 'green_powerhouse')).toBe(true);
  });

  it('render BudgetPanel bằng renderToStaticMarkup không lỗi runtime và hiển thị khung PPP', async () => {
    vi.resetModules();
    const state = createInitialState(baseSetup);
    state.economy.infraProjects = [
      {
        id: 'northSouthExpressway',
        model: 'bot',
        stage: 'operating',
        startedTurn: 1,
        buildTurnsLeft: 0,
        totalBuildTurns: 2,
        operateTurnsLeft: 9,
        totalOperateTurns: 12,
      },
    ];
    const actions = new Proxy({}, { get: () => vi.fn() });
    vi.doMock('@/store/useGameStore', () => ({
      useGameStore: (selector: (s: Record<string, unknown>) => unknown) =>
        selector({ game: state, ...actions }),
    }));

    const { BudgetPanel } = await import('@/components/desk/BudgetPanel');
    const html = renderToStaticMarkup(createElement(BudgetPanel));
    expect(html).toContain('Dự án Hạ tầng');
    expect(html).toContain('Tuyến Cao tốc Xuyên quốc gia');
    expect(html).toContain('Đang thu phí BOT (còn 9 Quý)');
    expect(html).toContain('Khởi công Dự án');
  });
});
