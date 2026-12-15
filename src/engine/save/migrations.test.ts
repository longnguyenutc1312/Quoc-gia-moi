import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { CURRENT_SAVE_VERSION, migrateSaveData } from './migrations';

describe('save/migrations', () => {
  it('fills v3.0 AI and digital currency defaults on older saves and preserves valid choices', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 312 });
    const oldSave = structuredClone(state) as any;
    delete oldSave.industrial.aiRegulation;
    delete oldSave.industrial.aiLaborPolicy;
    delete oldSave.economy.digitalCurrency;
    const migrated = migrateSaveData(oldSave);
    expect(migrated.ok).toBe(true);
    expect(migrated.state?.industrial?.aiRegulation).toBe('balanced');
    expect(migrated.state?.industrial?.aiLaborPolicy).toBe('none');
    expect(migrated.state?.economy.digitalCurrency).toBe('none');

    state.industrial!.aiRegulation = 'strictEu';
    state.industrial!.aiLaborPolicy = 'ubi';
    state.economy.digitalCurrency = 'cappedCbdc';
    const preserved = migrateSaveData(state);
    expect(preserved.state?.industrial?.aiRegulation).toBe('strictEu');
    expect(preserved.state?.industrial?.aiLaborPolicy).toBe('ubi');
    expect(preserved.state?.economy.digitalCurrency).toBe('cappedCbdc');
  });
  it('nâng cấp an toàn file save v1 thiếu trường mới lên v2', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 321 });
    const legacy = structuredClone(state) as unknown as Record<string, unknown>;
    legacy.version = 1;
    delete legacy.newborn;
    delete (legacy.calendar as Record<string, unknown>).endlessMode;
    delete (legacy.events as Record<string, unknown>).activeCrises;

    const res = migrateSaveData(legacy);
    expect(res.ok).toBe(true);
    expect(res.migratedFrom).toBe(1);
    expect(res.state?.version).toBe(CURRENT_SAVE_VERSION);
    expect(res.state?.newborn).toBeNull();
    expect(res.state?.calendar.endlessMode).toBe(false);
    expect(res.state?.events.activeCrises).toEqual([]);
  });

  it('bổ sung mặc định quyền lực mềm, ACI và phòng thủ mạng cho save cũ', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 654 });
    const legacy = structuredClone(state) as unknown as Record<string, unknown>;
    delete (legacy.diplomacy as Record<string, unknown>).softPowerProgram;
    delete (legacy.diplomacy as Record<string, unknown>).antiCoercionInstrument;
    delete (legacy.security as Record<string, unknown>).cyberDefense;
    delete (legacy.security as Record<string, unknown>).cyberResilience;
    const result = migrateSaveData(legacy);
    expect(result.ok).toBe(true);
    expect(result.state?.diplomacy.softPowerProgram).toBeNull();
    expect(result.state?.diplomacy.antiCoercionInstrument).toBe(false);
    expect(result.state?.security.cyberDefense).toBe(false);
    expect(result.state?.security.cyberResilience).toBe(0);
  });

  it('migrate save cũ suy ra học thuyết hợp chính thể và mặc định đầy đủ bộ đếm', () => {
    const state=createInitialState({...NATION_PRESETS[0].setup,seed:919});
    const legacy=structuredClone(state) as any;
    delete legacy.diplomacy.doctrine; delete legacy.diplomacy.doctrinePhase;
    delete legacy.diplomacy.doctrineCooldown; delete legacy.diplomacy.doctrineTransitionLag;
    const migrated=migrateSaveData(legacy);
    expect(migrated.state?.diplomacy.doctrine).toBe('normativePower');
    expect(migrated.state?.diplomacy.doctrinePhase).toBe('panda');
    expect(migrated.state?.diplomacy.doctrineCooldown).toBe(0);
    expect(migrated.state?.diplomacy.doctrineTransitionLag).toBe(0);
  });

  it('migrate save cũ bổ sung thang bậc đối tác và trạng thái hội nghị',()=>{
    const state=createInitialState({...NATION_PRESETS[0].setup,seed:920});const legacy=structuredClone(state) as any;
    delete legacy.diplomacy.firstVisitNationId;delete legacy.diplomacy.activeTreaties;delete legacy.diplomacy.pendingSummit;
    for(const relation of Object.values(legacy.diplomacy.nations) as any[]){delete relation.partnershipTier;delete relation.stateVisitUsed;}
    const result=migrateSaveData(legacy);expect(result.ok).toBe(true);expect(result.state?.diplomacy.firstVisitNationId).toBeNull();expect(result.state?.diplomacy.activeTreaties).toEqual([]);expect(result.state?.diplomacy.pendingSummit).toBeNull();expect(result.state?.diplomacy.nations.valeria.partnershipTier).toBe('normal');expect(result.state?.diplomacy.nations.valeria.stateVisitUsed).toBe(false);
  });

  it('nâng cấp save Phase 5 (v2) lên Phase 6 (v3) và tự điền đủ 4 slice mới', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 456 });
    const v2 = structuredClone(state) as unknown as Record<string, unknown>;
    v2.version = 2;
    delete v2.macroLevers;
    delete v2.industrial;
    delete v2.demographics;
    delete v2.resourcesClimate;
    const macro = v2.macro as Record<string, unknown>;
    delete macro.gdpPpp;
    delete macro.unemployment;
    delete macro.gini;

    const res = migrateSaveData(v2);
    expect(res.ok).toBe(true);
    expect(res.migratedFrom).toBe(2);
    expect(res.state?.version).toBe(CURRENT_SAVE_VERSION);
    expect(res.state?.macro.gdpPpp).toBeGreaterThan(0);
    expect(res.state?.macroLevers?.interestRate).toBe(0.05);
    expect(res.state?.industrial?.coreTech).toBeGreaterThan(0);
    expect(res.state?.demographics?.working).toBeGreaterThan(0);
    expect(res.state?.resourcesClimate?.resStock).toBeGreaterThan(0);
  });

  it('nâng cấp save Phase 6 (v3) lên Phase 7 (v4) và tự bổ sung Nội các 5 Bộ trưởng hợp lệ', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 789 });
    const v3 = structuredClone(state) as unknown as Record<string, unknown>;
    v3.version = 3;
    delete v3.cabinet;

    const res = migrateSaveData(v3);
    expect(res.ok).toBe(true);
    expect(res.migratedFrom).toBe(3);
    expect(res.state?.version).toBe(CURRENT_SAVE_VERSION);
    expect(res.state?.cabinet?.ministers.finance).toBeDefined();
    expect(res.state?.cabinet?.ministers.interior).toBeDefined();
    expect(res.state?.cabinet?.ministers.defense).toBeDefined();
    expect(res.state?.cabinet?.ministers.justice).toBeDefined();
    expect(res.state?.cabinet?.ministers.foreign).toBeDefined();
  });

  it('từ chối dữ liệu save từ phiên bản tương lai', () => {
    const res = migrateSaveData({ version: CURRENT_SAVE_VERSION + 5 });
    expect(res.ok).toBe(false);
  });

  it('nâng cấp save Phase 7 (v4) lên Phase 8 (v5) và tự điền globalOrder, dynasty, exile, asymmetricScenario', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 808 });
    const v4 = structuredClone(state) as unknown as Record<string, unknown>;
    v4.version = 4;
    delete v4.globalOrder;
    delete v4.dynasty;
    delete v4.exile;
    delete v4.asymmetricScenario;

    const res = migrateSaveData(v4);
    expect(res.ok).toBe(true);
    expect(res.migratedFrom).toBe(4);
    expect(res.state?.version).toBe(CURRENT_SAVE_VERSION);
    expect(res.state?.globalOrder?.worldOrder).toBe('rulesBased');
    expect(res.state?.dynasty?.generation).toBe(1);
    expect(res.state?.exile).toBeNull();
    expect(res.state?.asymmetricScenario).toBeNull();
  });

  it('bổ sung mặc định cơ chế thuế và quan liêu mới khi migrate save cũ', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 911 });
    const legacy = structuredClone(state) as unknown as Record<string, unknown>;
    const economy = legacy.economy as Record<string, unknown>;
    const bureaucracy = legacy.bureaucracy as Record<string, unknown>;
    delete economy.shadowEconomy;
    delete economy.globalMinTax;
    delete bureaucracy.stateCapture;
    delete bureaucracy.antiCorruptionModel;
    delete bureaucracy.competitiveCivilPay;

    const migrated = migrateSaveData(legacy);
    expect(migrated.ok).toBe(true);
    expect(migrated.state?.economy.shadowEconomy).toBe(18);
    expect(migrated.state?.economy.globalMinTax).toBe('none');
    expect(migrated.state?.bureaucracy.stateCapture).toBe(20);
    expect(migrated.state?.bureaucracy.antiCorruptionModel).toBe('topDown');
    expect(migrated.state?.bureaucracy.competitiveCivilPay).toBe(false);
  });

  it('tự động bổ sung unicornCompanies khi migrate save cũ chỉ có unicorns: number', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 909 });
    const legacy = structuredClone(state) as unknown as Record<string, unknown>;
    const ind = legacy.industrial as Record<string, unknown>;
    ind.unicorns = 3;
    delete ind.unicornCompanies;

    const res = migrateSaveData(legacy);
    expect(res.ok).toBe(true);
    expect(res.state?.industrial?.unicorns).toBe(3);
    expect(res.state?.industrial?.unicornCompanies?.length).toBe(3);
  });

  it('bổ sung mặc định nhà ở/PAYG cho demographics cũ và giữ nguyên giá trị đã lưu', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 910 });
    const legacy = structuredClone(state) as unknown as Record<string, unknown>;
    const demographics = legacy.demographics as Record<string, unknown>;
    delete demographics.housingMultiple;
    delete demographics.householdDebtToGdp;
    delete demographics.housingSupply;
    delete demographics.housingPolicy;
    delete demographics.welfareModel;
    delete demographics.pensionBalance;
    delete demographics.longTermCareCost;

    const migrated = migrateSaveData(legacy);
    expect(migrated.ok).toBe(true);
    expect(migrated.state?.demographics?.housingMultiple).toBe(4.5);
    expect(migrated.state?.demographics?.housingPolicy).toBe('market');
    expect(migrated.state?.demographics?.welfareModel).toBe('continental');

    demographics.housingMultiple = 8.2;
    demographics.housingPolicy = 'tokyoZoning';
    const existing = migrateSaveData(legacy);
    expect(existing.state?.demographics?.housingMultiple).toBe(8.2);
    expect(existing.state?.demographics?.housingPolicy).toBe('tokyoZoning');
  });

  it('bổ sung mặc định infraProjects = [] cho save cũ thiếu trường hạ tầng PPP', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 911 });
    const legacy = structuredClone(state) as unknown as Record<string, unknown>;
    delete (legacy.economy as Record<string, unknown>).infraProjects;

    const migrated = migrateSaveData(legacy);
    expect(migrated.ok).toBe(true);
    expect(migrated.state?.economy.infraProjects).toEqual([]);
  });

  it('chuyển đổi an toàn các chính thể ẩn trong save cũ về chính thể công khai hợp lệ', () => {
    for (const hiddenRegime of ['oneParty', 'militaryJunta', 'theocracy', 'absoluteMonarchy'] as const) {
      const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 955 });
      const legacy = structuredClone(state) as unknown as Record<string, unknown>;
      const setupObj = legacy.setup as Record<string, unknown>;
      setupObj.regime = hiddenRegime;
      setupObj.electoralSystem = 'none';

      const migrated = migrateSaveData(legacy);
      expect(migrated.ok).toBe(true);
      expect(migrated.state?.setup.regime).toBe('presidential');
      expect(migrated.state?.setup.electoralSystem).toBe('twoRound');
    }
  });
});
