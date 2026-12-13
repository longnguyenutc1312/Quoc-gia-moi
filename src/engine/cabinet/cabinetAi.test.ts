import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { appointMinister, dismissMinister } from '@/engine/cabinet/appoint';
import { tickCabinet } from '@/engine/cabinet/cabinetAi';
import { computeMinisterEfficiency, getMinistryEfficiency } from '@/engine/cabinet/efficiency';
import { round2 } from '@/engine/core/math';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('cabinet/cabinetAi — Nội các Có Cái tôi', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 202 };

  it('tính đúng công thức Eff_M = 0.5 + Comp/10 - 0.3*(Corrupt/100) và fallback 1.0 khi thiếu cabinet', () => {
    const state = createInitialState(setup);
    const fin = state.cabinet!.ministers.finance;
    const expected = round2(0.5 + fin.competence / 10 - 0.3 * (fin.corrupt / 100));
    expect(computeMinisterEfficiency(fin)).toBe(expected);
    expect(computeMinisterEfficiency(null)).toBe(1.0);

    const noCabinet = structuredClone(state);
    delete noCabinet.cabinet;
    expect(getMinistryEfficiency(noCabinet, 'finance')).toBe(1.0);
  });

  it('giảm Loyalty theo thời gian khi Ambition cao và cắt ngân sách, kích hoạt từ chức công khai khi Loyalty < 20', () => {
    const state = createInitialState(setup);
    state.economy.budget.interior = 40;
    state.cabinet!.ministers.interior.ambition = 9;
    state.cabinet!.ministers.interior.loyalty = 24;
    const prevApproval = state.macro.approval;
    const prevPc = state.resources.politicalCapital;

    const res = tickCabinet(state);
    // Sau tick: 24 + 2*(0.4-1) - 0.5*9 = 24 - 1.2 - 4.5 = 18.3 < 20 -> từ chức công khai
    expect(res.state.macro.approval).toBe(Math.max(0, prevApproval - 15));
    expect(res.state.resources.politicalCapital).toBe(Math.max(0, prevPc - 10));
    expect(res.triggeredAlerts.some((a) => a.includes('từ chức công khai'))).toBe(true);
  });

  it('kích hoạt đảo chính quân sự khi Bộ trưởng Quốc phòng có Loyalty < 15 và Ambition >= 7', () => {
    const state = createInitialState(setup);
    state.cabinet!.ministers.defense.loyalty = 12;
    state.cabinet!.ministers.defense.ambition = 8;

    const res = tickCabinet(state);
    expect(res.coupTriggered).not.toBeNull();
  });

  it('kích hoạt bất tín nhiệm khi Bộ trưởng Tài chính/Ngoại giao có Loyalty < 15, Ambition >= 8 và Lòng dân < 40', () => {
    const state = createInitialState(setup);
    state.macro.approval = 32;
    state.cabinet!.ministers.finance.loyalty = 10;
    state.cabinet!.ministers.finance.ambition = 9;

    const res = tickCabinet(state);
    expect(res.noConfidenceTriggered).toBe(true);
  });

  it('sa thải Vật tế thần giảm 50% nhiệt bê bối nhưng trừ -12 Loyalty cho 4 Bộ trưởng còn lại', () => {
    const state = createInitialState(setup);
    state.hidden.scandalHeat = 60;
    const beforeLoyalties = {
      interior: state.cabinet!.ministers.interior.loyalty,
      defense: state.cabinet!.ministers.defense.loyalty,
      justice: state.cabinet!.ministers.justice.loyalty,
      foreign: state.cabinet!.ministers.foreign.loyalty,
    };

    const res = dismissMinister(state, 'finance', 'scapegoat');
    expect(res.ok).toBe(true);
    expect(res.state.hidden.scandalHeat).toBe(30);
    expect(res.state.cabinet!.ministers.interior.loyalty).toBe(Math.max(0, beforeLoyalties.interior - 12));
    expect(res.state.cabinet!.ministers.defense.loyalty).toBe(Math.max(0, beforeLoyalties.defense - 12));
    expect(res.state.cabinet!.ministers.justice.loyalty).toBe(Math.max(0, beforeLoyalties.justice - 12));
    expect(res.state.cabinet!.ministers.foreign.loyalty).toBe(Math.max(0, beforeLoyalties.foreign - 12));
  });

  it('trong chính thể Đại nghị, sa thải hoặc thay thế Bộ trưởng liên minh làm tan vỡ liên minh ngay lập tức', () => {
    const parlSetup = {
      ...NATION_PRESETS[0].setup,
      regime: 'parliamentary' as const,
      electoralSystem: 'pr' as const,
      seed: 303,
    };
    const state = createInitialState(parlSetup);
    // Đảm bảo có đảng liên minh nhỏ gắn cho Ngoại giao
    const foreignMin = state.cabinet!.ministers.foreign;
    if (foreignMin.partyId) {
      const res = appointMinister(state, 'foreign', 'min_for_an');
      expect(res.ok).toBe(true);
      expect(res.coalitionCollapsed).toBe(true);
    }
  });
});
