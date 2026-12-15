import { describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

vi.hoisted(() => {
  const memory = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => {
        memory.set(k, v);
      },
      removeItem: (k: string) => {
        memory.delete(k);
      },
      clear: () => {
        memory.clear();
      },
    },
    configurable: true,
    writable: true,
  });
});
import { NATION_PRESETS } from '@/data';
import { ADVISOR_POOL } from '@/data/advisors';
import { createInitialState } from '@/engine/setup/createInitialState';
import { migrateSaveData } from '@/engine/save/migrations';
import {
  dismissAdvisor,
  generateAdvisorBriefing,
  hireAdvisor,
  tickAdvisor,
} from './advisorEngine';
import { AdvisorDialog } from '@/components/desk/AdvisorDialog';
import { BriefingReport } from '@/components/desk/BriefingReport';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';

function createCrisisState() {
  const state = createInitialState({
    ...NATION_PRESETS[0].setup,
    seed: 101,
    randomizeWorld: false,
  });
  state.resources.politicalCapital = 40;
  state.resources.treasury = 15; // Thâm hụt / cạn kiệt
  state.macro.inflation = 10.5;
  state.economy.taxes.corporate = 0.42;
  if (state.resourcesClimate) state.resourcesClimate.greenRatio = 15; // CBAM
  state.hidden.undergroundPressure = 75; // Ẩn
  if (state.factions?.military) state.factions.military.approval = 25; // Ẩn
  const firstMinister = Object.values(state.cabinet?.ministers ?? {})[0];
  if (firstMinister) {
    firstMinister.loyalty = 20;
    firstMinister.ambition = 80;
  }
  return state;
}

describe('Hệ thống Cố vấn Chiến lược (advisorEngine)', () => {
  it('có đủ 9 cố vấn chia đều 3 cấp bậc', () => {
    expect(ADVISOR_POOL).toHaveLength(9);
    expect(ADVISOR_POOL.filter((a) => a.tier === 1)).toHaveLength(3);
    expect(ADVISOR_POOL.filter((a) => a.tier === 2)).toHaveLength(3);
    expect(ADVISOR_POOL.filter((a) => a.tier === 3)).toHaveLength(3);
  });

  it('lọc cảnh báo chính xác theo cấp bậc: Cấp 1 chỉ thấy <= 2 bề nổi, Cấp 2 thấy chuyên ngành, Cấp 3 thấy toàn bộ kể cả chỉ số ẩn', () => {
    const base = createCrisisState();

    expect(generateAdvisorBriefing(base)).toHaveLength(0);

    // Cấp 1: tối đa 2 cảnh báo bề nổi, không có isHiddenIntel
    const t1 = hireAdvisor(base, 'adminClerk');
    const t1Brief = generateAdvisorBriefing(t1);
    expect(t1Brief.length).toBeLessThanOrEqual(2);
    expect(t1Brief.some((i) => i.isHiddenIntel)).toBe(false);

    // Cấp 2 Kinh tế: thấy sâu về kinh tế
    const t2Econ = hireAdvisor(base, 'macroEconomist');
    const t2Brief = generateAdvisorBriefing(t2Econ);
    expect(t2Brief.some((i) => i.domain === 'economy')).toBe(true);
    expect(t2Brief.some((i) => i.id === 'econ-laffer-corp')).toBe(true);
    expect(t2Brief.some((i) => i.id === 'econ-cbam')).toBe(true);

    // Cấp 3 Toàn năng: thấy toàn bộ kể cả isHiddenIntel
    const t3 = hireAdvisor(base, 'grandStrategist');
    const t3Brief = generateAdvisorBriefing(t3);
    expect(t3Brief.length).toBeGreaterThan(t2Brief.length);
    expect(t3Brief.some((i) => i.isHiddenIntel)).toBe(true);
    expect(t3Brief.some((i) => i.id === 'sec-underground-pressure')).toBe(true);
    expect(t3Brief.some((i) => i.id === 'sec-coup-risk')).toBe(true);
    expect(t3Brief.some((i) => i.id === 'pol-cabinet-betrayal')).toBe(true);
  });

  it('hireAdvisor, tickAdvisor trừ lương + tác dụng phụ + tăng shadowInfluence và dismissAdvisor hoạt động đúng', () => {
    const base = createCrisisState();
    const hired = hireAdvisor(base, 'spymaster');
    expect(hired.advisor?.activeAdvisorId).toBe('spymaster');
    expect(hired.resources.politicalCapital).toBeLessThan(base.resources.politicalCapital);

    const ticked = tickAdvisor(hired);
    expect(ticked.resources.treasury).toBeCloseTo(hired.resources.treasury - 4.5, 1);
    expect(ticked.advisor?.tenureTurns).toBe(1);
    expect(ticked.advisor?.shadowInfluence).toBeGreaterThan(0);
    expect(ticked.core.ruleOfLaw).toBeLessThan(hired.core.ruleOfLaw);

    const amicable = dismissAdvisor(ticked, 'amicable');
    expect(amicable.advisor?.activeAdvisorId).toBeNull();
    expect(amicable.hidden.undergroundPressure).toBe(ticked.hidden.undergroundPressure);

    const abrupt = dismissAdvisor(ticked, 'abrupt');
    expect(abrupt.advisor?.activeAdvisorId).toBeNull();
    expect(abrupt.hidden.undergroundPressure).toBeGreaterThan(amicable.hidden.undergroundPressure);
  });

  it('tương thích save cũ không có trường advisor', () => {
    const legacy = createInitialState({ ...NATION_PRESETS[0].setup, seed: 55, randomizeWorld: false });
    const raw = structuredClone(legacy) as unknown as Record<string, unknown>;
    delete raw.advisor;
    const res = migrateSaveData(raw);
    expect(res.ok).toBe(true);
    expect(res.state?.advisor).toEqual({
      activeAdvisorId: null,
      hiredTurn: null,
      tenureTurns: 0,
      shadowInfluence: 0,
    });
  });

  it('render AdvisorDialog và BriefingReport không lỗi runtime và thuần Việt', async () => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    useGameStore.getState().startNewGame({ ...NATION_PRESETS[0].setup, seed: 101, randomizeWorld: false });
    const current = useGameStore.getState().game!;
    useGameStore.setState({
      game: hireAdvisor({ ...current, resources: { ...current.resources, politicalCapital: 40 } }, 'grandStrategist'),
    });
    useUiStore.setState({ advisorDialogOpen: true });

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(
          <>
            <BriefingReport />
            <AdvisorDialog />
          </>,
        );
      });
      expect(host.textContent).toContain('Tham mưu từ Cố vấn');
      expect(host.textContent).toContain('Mở Phòng Cố vấn');
      expect(host.textContent).toContain('Quân sư Hoàng Trọng Nghĩa');
      expect(document.body.textContent).toContain('Phòng Cố vấn Chiến lược');
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });
});
