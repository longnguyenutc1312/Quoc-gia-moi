import { describe, expect, it } from 'vitest';
import { NATION_PRESETS, TREATIES } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { tickIndustrial } from '@/engine/economy/industrial';
import { imposeSanction, tickSanctions } from './sanctions';
import {
  computeRivalReaction,
  expectedCongressSupport,
  getPartnershipFdiMultiplier,
  getPartnershipSanctionReduction,
  getVisitTreasuryCost,
  negotiateTreaty,
  ratifyTreaty,
  startSummit,
  tickActiveTreaties,
} from './summits';

const game = () => createInitialState({ ...NATION_PRESETS[0].setup, seed: 741, randomizeWorld: false });

describe('ngoại giao thượng đỉnh & hiệp ước', () => {
  it('đăng ký đủ tám mẫu hiệp ước đa lĩnh vực có ngưỡng phê chuẩn hợp lệ', () => {
    expect(TREATIES).toHaveLength(8);
    expect(TREATIES.every((t) => [51, 67].includes(t.ratificationThreshold))).toBe(true);
  });

  it('chạy đủ bốn bước, công du đầu tiên phát tín hiệu và thăm cấp Nhà nước chỉ một lần', () => {
    let s = game();
    const r = startSummit(s, 'valeria', 'outbound', 'state');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    s = r.state;
    expect(s.diplomacy.firstVisitNationId).toBe('valeria');
    expect(s.diplomacy.nations.valeria.partnershipTier).toBe('csp');
    expect(startSummit(s, 'valeria', 'outbound', 'state').ok).toBe(false);

    const n = negotiateTreaty(s, 'regionalFortressFta', 'accept');
    expect(n.ok).toBe(true);
    if (!n.ok) return;
    expect(n.state.diplomacy.pendingSummit?.step).toBe('rivalReaction');
    expect(n.state.diplomacy.pendingSummit?.rivalResponse).toBeTruthy();

    const cr = computeRivalReaction(n.state);
    expect(cr.ok).toBe(true);
    if (!cr.ok) return;
    expect(cr.state.diplomacy.pendingSummit?.step).toBe('ratification');

    const passed = ratifyTreaty(cr.state, { vote: 'for' });
    expect(passed.ok).toBe(true);
    if (passed.ok) expect(passed.state.diplomacy.activeTreaties).toHaveLength(1);
  });

  it('phân biệt rõ Công du (outbound) và Đón tiếp (host) về ngân sách lễ tân, thưởng quan hệ/vị thế/tín nhiệm và cường độ phản ứng', () => {
    expect(getVisitTreasuryCost('outbound', 'official')).toBe(0);
    expect(getVisitTreasuryCost('outbound', 'state')).toBe(1);
    expect(getVisitTreasuryCost('host', 'official')).toBe(2);
    expect(getVisitTreasuryCost('host', 'state')).toBe(4);

    const baseOut = game();
    baseOut.diplomacy.doctrine = 'multiAlignment';
    const outRes = startSummit(baseOut, 'valeria', 'outbound', 'official');
    expect(outRes.ok).toBe(true);
    if (!outRes.ok) return;

    const baseHost = game();
    baseHost.diplomacy.doctrine = 'multiAlignment';
    const hostRes = startSummit(baseHost, 'valeria', 'host', 'official');
    expect(hostRes.ok).toBe(true);
    if (!hostRes.ok) return;

    // Đón tiếp tốn +2 tỷ ngân sách hơn Công du ở Thăm chính thức
    expect(baseHost.resources.treasury - hostRes.state.resources.treasury).toBe(2);
    expect(baseOut.resources.treasury - outRes.state.resources.treasury).toBe(0);

    // Đón tiếp cộng thêm +3 Quan hệ, +2 Vị thế Quốc tế và +2 Tín nhiệm nội địa
    expect(hostRes.state.diplomacy.nations.valeria.relation - outRes.state.diplomacy.nations.valeria.relation).toBe(3);
    expect(hostRes.state.core.diplomacy - outRes.state.core.diplomacy).toBe(2);
    expect(hostRes.state.macro.approval - outRes.state.macro.approval).toBe(2);

    // Công du giảm 20% phản ứng đối thủ, Đón tiếp tăng 25% phản ứng đối thủ
    const outRivalLoss = baseOut.diplomacy.nations.korsakov.relation - outRes.state.diplomacy.nations.korsakov.relation;
    const hostRivalLoss = baseHost.diplomacy.nations.korsakov.relation - hostRes.state.diplomacy.nations.korsakov.relation;
    expect(hostRivalLoss).toBeGreaterThan(outRivalLoss);
  });

  it('áp dụng lợi ích thực tế của 4 Bậc Đối tác vào FDI, giảm thiệt hại cấm vận và Tập thắng phê chuẩn', () => {
    const sNormal = game();
    expect(getPartnershipFdiMultiplier(sNormal)).toBe(1);
    expect(getPartnershipSanctionReduction(sNormal)).toBe(0);

    const sComp = game();
    sComp.diplomacy.nations.ostria.partnershipTier = 'comprehensive';
    expect(getPartnershipFdiMultiplier(sComp)).toBeCloseTo(1.04, 5);

    const sStrat = game();
    sStrat.diplomacy.nations.ostria.partnershipTier = 'strategic';
    expect(getPartnershipFdiMultiplier(sStrat)).toBeCloseTo(1.08, 5);
    expect(getPartnershipSanctionReduction(sStrat)).toBeCloseTo(0.2, 5);

    const sCsp = game();
    sCsp.diplomacy.nations.ostria.partnershipTier = 'csp';
    expect(getPartnershipFdiMultiplier(sCsp)).toBeCloseTo(1.12, 5);
    expect(getPartnershipSanctionReduction(sCsp)).toBeCloseTo(0.35, 5);

    // Kiểm tra tác động thực sự lên tickIndustrial (FDI)
    sNormal.industrial!.fdiStock = 100;
    sCsp.industrial!.fdiStock = 100;
    sNormal.core.ruleOfLaw = 80;
    sCsp.core.ruleOfLaw = 80;
    const indNormal = tickIndustrial(sNormal);
    const indCsp = tickIndustrial(sCsp);
    expect(indCsp.deltaFdi).toBeGreaterThan(indNormal.deltaFdi);

    // Kiểm tra tác động giảm thiệt hại cấm vận trong tickSanctions
    const sancNormal = tickSanctions(imposeSanction(sNormal, 'valeria', 'economic', 2));
    const sancCsp = tickSanctions(imposeSanction(sCsp, 'valeria', 'economic', 2));
    expect(sancCsp.macro.investmentSafety).toBeGreaterThan(sancNormal.macro.investmentSafety);

    // Kiểm tra +6% Tập thắng phê chuẩn khi ký hiệp ước với đối tác CSP
    const supNormal = expectedCongressSupport(sNormal, 'greenEconomicPartnership', 'accept', 'ostria');
    const supCsp = expectedCongressSupport(sCsp, 'greenEconomicPartnership', 'accept', 'ostria');
    expect(supCsp - supNormal).toBeCloseTo(6, 1);
  });

  it('học thuyết Cân bằng Linh hoạt và Trung lập khóa hiệp ước căn cứ luân phiên', () => {
    const s = game();
    s.diplomacy.doctrine = 'bamboo';
    expect(negotiateTreaty(s, 'rotationalBasePact', 'accept').ok).toBe(false);
    s.diplomacy.doctrine = 'armedNeutrality';
    expect(negotiateTreaty(s, 'rotationalBasePact', 'accept').ok).toBe(false);
  });

  it('Điều khoản Thuốc độc khóa FTA với đối tác khác', () => {
    const s = game();
    s.diplomacy.activeTreaties = [
      {
        id: 'toxic',
        templateId: 'regionalFortressFta',
        partnerNationId: 'valeria',
        strategy: 'accept',
        hasSideLetter: false,
        provisional: false,
        reviewTurnsLeft: 2,
        benefitScale: 1,
        bindingTerms: ['Điều khoản Thuốc độc'],
        turnsActive: 0,
      },
    ];
    s.diplomacy.pendingSummit = { nationId: 'korsakov', role: 'outbound', level: 'official', step: 'negotiation' };
    expect(negotiateTreaty(s, 'regionalFortressFta', 'accept').ok).toBe(false);
  });

  it('Tự trói tay chỉ khả dụng khi ủng hộ thấp và cải thiện phần nhượng bộ', () => {
    const s = game();
    s.diplomacy.pendingSummit = {
      nationId: 'valeria',
      role: 'outbound',
      level: 'official',
      step: 'negotiation',
      expectedSupport: 40,
      ratificationSupport: 40,
    };
    s.macro.approval = 40;
    const baseExpected = expectedCongressSupport(s, 'cleanNetworkAiDeal', 'tyingHands', 'valeria');
    const result = negotiateTreaty(s, 'cleanNetworkAiDeal', 'tyingHands');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.state.diplomacy.pendingSummit?.expectedSupport).toBeGreaterThan(baseExpected);
    }
    s.macro.approval = 70;
    expect(negotiateTreaty(s, 'cleanNetworkAiDeal', 'tyingHands').ok).toBe(false);
  });

  it('tự động tính phản ứng Bước 3 ngay khi kết thúc Bước 2 và không trừ trùng khi chuyển sang Bước 4', () => {
    const s = game();
    s.diplomacy.pendingSummit = {
      nationId: 'valeria',
      role: 'outbound',
      level: 'state',
      step: 'negotiation',
      expectedSupport: 40,
      ratificationSupport: 40,
    };
    const negotiated = negotiateTreaty(s, 'cleanNetworkAiDeal', 'accept');
    expect(negotiated.ok).toBe(true);
    if (!negotiated.ok) return;

    const p = negotiated.state.diplomacy.pendingSummit!;
    expect(p.step).toBe('rivalReaction');
    expect(p.rivalReactionType).toBe('warningSanction');
    expect(p.rivalNationId).toBe('korsakov');
    expect(p.rivalSupportDelta).toBeLessThan(0);
    expect(p.ratificationSupport).toBeLessThan(p.expectedSupport!);

    const supportAfterStep2 = p.ratificationSupport;
    const reaction = computeRivalReaction(negotiated.state);
    expect(reaction.ok).toBe(true);
    if (!reaction.ok) return;
    expect(reaction.state.diplomacy.pendingSummit?.step).toBe('ratification');
    expect(reaction.state.diplomacy.pendingSummit?.ratificationSupport).toBe(supportAfterStep2);
  });

  it('phê chuẩn thất bại không tạo hiệp ước; rút lại không tốn đền bù; áp dụng tạm gây tổn hại ổn định và luật pháp', () => {
    const s = game();
    s.diplomacy.pendingSummit = {
      nationId: 'valeria',
      role: 'outbound',
      level: 'official',
      step: 'ratification',
      treatyId: 'nuclearLifecycleTreaty',
      strategy: 'accept',
      ratificationSupport: 10,
    };
    const withdrawn = ratifyTreaty(s, { vote: 'against', sidePayments: { military: 4 } });
    expect(withdrawn.ok).toBe(true);
    if (withdrawn.ok) {
      expect(withdrawn.state.diplomacy.activeTreaties).toHaveLength(0);
      expect(withdrawn.state.resources.treasury).toBe(s.resources.treasury);
    }

    s.diplomacy.pendingSummit = {
      nationId: 'valeria',
      role: 'outbound',
      level: 'official',
      step: 'ratification',
      treatyId: 'nuclearLifecycleTreaty',
      strategy: 'accept',
      ratificationSupport: 10,
    };
    const rejected = ratifyTreaty(s, { vote: 'for' });
    expect(rejected.ok).toBe(true);
    if (rejected.ok) expect(rejected.state.diplomacy.activeTreaties).toHaveLength(0);

    s.diplomacy.pendingSummit = {
      nationId: 'valeria',
      role: 'outbound',
      level: 'official',
      step: 'ratification',
      treatyId: 'nuclearLifecycleTreaty',
      strategy: 'accept',
      ratificationSupport: 10,
    };
    const temporary = ratifyTreaty(s, { vote: 'for', provisional: true });
    expect(temporary.ok).toBe(true);
    if (temporary.ok) {
      expect(temporary.state.diplomacy.activeTreaties?.[0].provisional).toBe(true);
      expect(temporary.state.macro.stability).toBeLessThan(s.macro.stability);
      expect(temporary.state.core.ruleOfLaw).toBeLessThan(s.core.ruleOfLaw);
    }
  });

  it('vận hành định kỳ hiệp ước, giảm review đếm ngược và tăng lợi ích', () => {
    const s = game();
    s.diplomacy.activeTreaties = [
      {
        id: 'treaty',
        templateId: 'regionalFortressFta',
        partnerNationId: 'valeria',
        strategy: 'accept',
        hasSideLetter: false,
        provisional: false,
        reviewTurnsLeft: 4,
        benefitScale: 1,
        bindingTerms: [],
        turnsActive: 0,
      },
    ];
    const ticked = tickActiveTreaties(s);
    expect(ticked.diplomacy.activeTreaties![0].reviewTurnsLeft).toBe(3);
    expect(ticked.macro.gdpGrowth).toBeGreaterThan(s.macro.gdpGrowth);
  });

  it('tập thắng dựa trên ủng hộ nội địa và ở trong biên 0–100', () => {
    const s = game();
    expect(expectedCongressSupport(s)).toBeGreaterThanOrEqual(0);
    expect(expectedCongressSupport(s)).toBeLessThanOrEqual(100);
  });
});
