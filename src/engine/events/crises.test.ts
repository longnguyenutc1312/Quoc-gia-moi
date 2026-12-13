import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { checkAndTriggerCrises } from '@/engine/events/crises';

function makeState(presetId = 'unitaryPresidential') {
  const preset = NATION_PRESETS.find((p) => p.id === presetId) ?? NATION_PRESETS[0];
  return createInitialState({ ...preset.setup, seed: 42 });
}

describe('crises engine', () => {
  it('kích hoạt Khủng hoảng Tài chính khi nợ công > 100% GDP', () => {
    const s = makeState();
    s.macro.publicDebt = s.macro.gdp * 1.15;
    const next = checkAndTriggerCrises(s);
    expect(
      next.events.activeCrises.some((c) => c.crisisId === 'crisis_financial_meltdown'),
    ).toBe(true);
    expect(
      next.events.hand.some((h) => h.eventId === 'crisis_financial_meltdown'),
    ).toBe(true);
  });

  it('kích hoạt Khủng hoảng Ly khai khi vùng bản sắc có bất mãn > 75%', () => {
    const s = makeState();
    const idRegion = Object.values(s.regions).find((r) => r.hasIdentity);
    expect(idRegion).toBeDefined();
    s.regions[idRegion!.id].discontent = 82;
    const next = checkAndTriggerCrises(s);
    expect(
      next.events.activeCrises.some((c) => c.crisisId === 'crisis_regional_secession'),
    ).toBe(true);
  });

  it('kích hoạt Xung đột Biên giới khi căng thẳng láng giềng >= 75 và khởi tạo war', () => {
    const s = makeState();
    s.diplomacy.nations.maravia.tension = 85;
    const next = checkAndTriggerCrises(s);
    expect(
      next.events.activeCrises.some((c) => c.crisisId === 'crisis_border_war'),
    ).toBe(true);
    expect(next.security.war).not.toBeNull();
    expect(next.security.war?.rallyTurnsLeft).toBe(2);
  });

  it('kích hoạt Hồ sơ Mật bị Rò rỉ khi scandalHeat >= 55', () => {
    const s = makeState();
    s.hidden.scandalHeat = 65;
    const next = checkAndTriggerCrises(s);
    expect(
      next.events.activeCrises.some((c) => c.crisisId === 'crisis_leaked_dossier'),
    ).toBe(true);
  });

  it('áp dụng tác động cấu hình Liên bang khi Đại dịch X nổ ra', () => {
    const sFed = makeState('federalParliamentary');
    sFed.calendar.year = 2;
    sFed.core.diplomacy = 75;
    sFed.economy.budget.interior = 80;
    const baseline = sFed.macro.stability;
    // Ép seed hoặc kiểm tra trực tiếp logic bằng cách chạy nhiều seed
    let triggered = false;
    for (let seed = 1; seed <= 30; seed++) {
      sFed.rngState = seed;
      const next = checkAndTriggerCrises(sFed);
      if (next.events.activeCrises.some((c) => c.crisisId === 'crisis_pandemic')) {
        expect(next.macro.stability).toBeLessThan(baseline);
        triggered = true;
        break;
      }
    }
    expect(triggered).toBe(true);
  });
});
