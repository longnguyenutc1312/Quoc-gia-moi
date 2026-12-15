import type { AdvisorInsight, AdvisorProfile, GameState } from '@/types';
import { ADVISOR_MAP } from '@/data/advisors';
import { clamp, round1 } from '@/engine/core/math';

const SEVERITY_RANK: Record<AdvisorInsight['severity'], number> = {
  critical: 0,
  warning: 1,
  opportunity: 2,
};

function sortInsights(items: AdvisorInsight[]): AdvisorInsight[] {
  return [...items].sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
}

/**
 * Quét toàn bộ điểm nóng trong GameState và lọc theo Cấp bậc / Chuyên ngành của Cố vấn đang thuê.
 */
export function generateAdvisorBriefing(state: GameState): AdvisorInsight[] {
  const activeId = state.advisor?.activeAdvisorId;
  if (!activeId) return [];
  const profile: AdvisorProfile | undefined = ADVISOR_MAP[activeId];
  if (!profile) return [];

  const insights: AdvisorInsight[] = [];

  // 1. Kinh tế
  if (state.resources.treasury < 25 || state.macro.publicDebt > state.macro.gdp * 0.85) {
    insights.push({
      id: 'econ-debt-treasury',
      severity: 'critical',
      domain: 'economy',
      title: 'Ngân khố cạn kiệt & áp lực nợ công',
      detail: `Ngân sách còn ${round1(state.resources.treasury)} tỷ; nợ công đạt ${round1(state.macro.publicDebt)} tỷ.`,
      suggestedAction: 'Cân đối lại ngân sách 5 bộ ngành hoặc điều chỉnh nhẹ thuế tiêu dùng/tài sản.',
    });
  }

  if (state.economy.taxes.corporate > 0.4) {
    insights.push({
      id: 'econ-laffer-corp',
      severity: 'warning',
      domain: 'economy',
      title: 'Thuế Doanh nghiệp vượt ngưỡng tháo chạy vốn',
      detail: `Thuế TNDN đang ở ${Math.round(state.economy.taxes.corporate * 100)}%, vượt đỉnh Laffer và dễ khiến vốn ngoại rút đi.`,
      suggestedAction: 'Hạ thuế Doanh nghiệp về vùng 22%–30% để bảo vệ tăng trưởng.',
    });
  }

  if (state.macro.inflation > 8) {
    insights.push({
      id: 'econ-high-inflation',
      severity: 'critical',
      domain: 'economy',
      title: 'Lạm phát leo thang mất kiểm soát',
      detail: `Lạm phát hiện ở ${round1(state.macro.inflation)}%, bào mòn sức mua và lòng dân.`,
      suggestedAction: 'Tăng lãi suất cơ bản NHTW và tránh in tiền bù thâm hụt.',
    });
  }

  if ((state.economy.shadowEconomy ?? 0) > 50) {
    insights.push({
      id: 'econ-shadow',
      severity: 'warning',
      domain: 'economy',
      title: 'Kinh tế ngầm phình to gây thất thu thuế',
      detail: `Tỷ trọng kinh tế ngầm đạt ${round1(state.economy.shadowEconomy ?? 0)}%.`,
      suggestedAction: 'Tăng ngân sách Bộ Tư pháp và triển khai chính sách minh bạch hóa.',
    });
  }

  if (state.economy.taxes.corporate < 0.15 && !state.economy.globalMinTax) {
    insights.push({
      id: 'econ-gmt',
      severity: 'opportunity',
      domain: 'economy',
      title: 'Rủi ro & cơ hội Thuế tối thiểu toàn cầu',
      detail: 'Thuế TNDN dưới 15% khiến quốc gia có nguy cơ mất quyền thu thuế phần chênh lệch vào tay nước khác.',
      suggestedAction: 'Xem xét nâng thuế TNDN lên tối thiểu 15% hoặc bật Thuế tối thiểu toàn cầu.',
    });
  }

  if ((state.resourcesClimate?.climateRisk ?? 0) > 65) {
    insights.push({
      id: 'econ-dutch-disease',
      severity: 'warning',
      domain: 'economy',
      title: 'Dấu hiệu Bệnh Hà Lan do lệ thuộc tài nguyên',
      detail: 'Xuất khẩu tài nguyên thô đang làm suy yếu năng lực cạnh tranh công nghiệp chế tạo.',
      suggestedAction: 'Trích lập Quỹ Tài sản Quốc gia và tăng đầu tư R&D.',
    });
  }

  if ((state.resourcesClimate?.greenRatio ?? 100) < 25) {
    insights.push({
      id: 'econ-cbam',
      severity: 'warning',
      domain: 'economy',
      title: 'Nguy cơ chịu thuế các-bon biên giới (CBAM)',
      detail: `Tỷ lệ năng lượng xanh mới đạt ${round1(state.resourcesClimate?.greenRatio ?? 0)}%, hàng xuất khẩu dễ bị đánh thuế môi trường.`,
      suggestedAction: 'Tăng nhẹ ngân sách Chuyển dịch Xanh trong mục Vĩ mô.',
    });
  }

  if ((state.industrial?.unicorns ?? 0) > 0 && state.economy.taxes.corporate > 0.32) {
    insights.push({
      id: 'econ-unicorn-flight',
      severity: 'warning',
      domain: 'economy',
      title: 'Doanh nghiệp Kỳ lân có nguy cơ dời trụ sở',
      detail: 'Thuế doanh nghiệp cao đang làm giảm sức hấp dẫn của hệ sinh thái công nghệ lõi.',
      suggestedAction: 'Giữ thuế TNDN ở mức cạnh tranh hoặc tăng hỗ trợ R&D.',
    });
  }

  // 2. Xã hội & Dân số
  if ((state.demographics?.pensionBalance ?? 0) < 0) {
    insights.push({
      id: 'soc-pension-deficit',
      severity: 'critical',
      domain: 'economy',
      title: 'Quỹ Hưu trí đang thâm hụt',
      detail: `Quỹ Hưu trí âm ${round1(Math.abs(state.demographics?.pensionBalance ?? 0))} tỷ, tạo gánh nặng trực tiếp lên ngân khố.`,
      suggestedAction: 'Điều chỉnh tuổi nghỉ hưu hoặc tăng tỷ trọng đóng góp an sinh.',
    });
  }

  if ((state.demographics?.tfr ?? 2.1) < 1.5) {
    insights.push({
      id: 'soc-housing-bubble',
      severity: 'warning',
      domain: 'economy',
      title: 'Tỷ suất sinh giảm sâu dưới mức thay thế',
      detail: `Tỷ suất sinh (TFR) hiện chỉ còn ${round1(state.demographics?.tfr ?? 0)}.`,
      suggestedAction: 'Xem xét tăng Trợ cấp Khuyến sinh hoặc chính sách nhà ở xã hội.',
    });
  }

  if ((state.population?.citizens?.satisfaction ?? 100) < 30) {
    insights.push({
      id: 'soc-contract-breach',
      severity: 'critical',
      domain: 'general',
      title: 'Nguy cơ vỡ Khế ước Xã hội',
      detail: `Mức hài lòng công dân xuống còn ${round1(state.population?.citizens?.satisfaction ?? 0)}%, dễ bùng phát bất ổn diện rộng.`,
      suggestedAction: 'Giảm gánh nặng thuế tiêu dùng/TNCN và giữ ngân sách Bộ Nội vụ ổn định.',
    });
  }

  // 3. Chính trị & Nội các
  const ministersList = Array.isArray(state.cabinet?.ministers)
    ? state.cabinet.ministers
    : Object.values(state.cabinet?.ministers ?? {});
  const disloyalMinisters = ministersList.filter(
    (m) => m.loyalty < 35 && m.ambition > 60,
  );
  if (disloyalMinisters.length > 0) {
    insights.push({
      id: 'pol-cabinet-betrayal',
      severity: 'critical',
      domain: 'security',
      title: 'Bộ trưởng chủ chốt có dấu hiệu phản bội',
      detail: `${disloyalMinisters[0].name} (${disloyalMinisters[0].ministry}) có trung thành thấp (${round1(disloyalMinisters[0].loyalty)}) nhưng tham vọng cao.`,
      suggestedAction: 'Cân nhắc thay thế nhân sự hoặc giám sát chặt trong Phòng Nội các.',
      isHiddenIntel: true,
    });
  }

  if ((state.bureaucracy?.stateCapture ?? 0) > 65) {
    insights.push({
      id: 'pol-state-capture',
      severity: 'warning',
      domain: 'general',
      title: 'Thâu tóm Nhà nước ở mức báo động',
      detail: `Chỉ số Thâu tóm Nhà nước đạt ${round1(state.bureaucracy?.stateCapture ?? 0)}%, làm méo mó quyết sách công.`,
      suggestedAction: 'Tăng cường độc lập tư pháp và hạn chế nhượng bộ nhóm tài phiệt.',
      isHiddenIntel: true,
    });
  }

  if (state.calendar.turnsUntilElection !== null && state.calendar.turnsUntilElection <= 2) {
    insights.push({
      id: 'pol-upcoming-election',
      severity: 'opportunity',
      domain: 'diplomacy',
      title: 'Sắp bước vào kỳ Bầu cử Quốc gia',
      detail: `Chỉ còn ${state.calendar.turnsUntilElection} Quý nữa là đến bầu cử.`,
      suggestedAction: 'Tập trung giữ lòng dân và tránh thông qua các sắc thuế gây phản ứng mạnh.',
    });
  }

  // 4. An ninh & Chỉ số ẩn
  if (state.hidden.undergroundPressure > 60) {
    insights.push({
      id: 'sec-underground-pressure',
      severity: 'critical',
      domain: 'security',
      title: 'Cảnh báo Bẫy Ảo giác Ổn định (Áp suất ngầm cao)',
      detail: `Áp suất ngầm đang tích tụ ở mức ${round1(state.hidden.undergroundPressure)}/100 dù bề mặt có vẻ yên ả.`,
      suggestedAction: 'Mở kênh đối thoại xã hội hoặc nới lỏng kiểm soát để xả áp trước khi bùng nổ.',
      isHiddenIntel: true,
    });
  }

  if ((state.factions?.military?.approval ?? 100) < 35) {
    insights.push({
      id: 'sec-coup-risk',
      severity: 'critical',
      domain: 'security',
      title: 'Nguy cơ Đảo chính Quân sự tăng cao',
      detail: `Mức hài lòng của phe Quân đội xuống còn ${round1(state.factions?.military?.approval ?? 0)}%.`,
      suggestedAction: 'Giữ hài lòng phe Quân đội và tránh cắt đột ngột ngân sách Quốc phòng dưới 60%.',
      isHiddenIntel: true,
    });
  }

  const regionsList = Array.isArray(state.regions)
    ? state.regions
    : Object.values(state.regions ?? {});
  const restiveRegion = regionsList.find((r) => r.separatism > 60);
  if (restiveRegion) {
    insights.push({
      id: 'sec-separatism',
      severity: 'warning',
      domain: 'security',
      title: `Điểm nóng ly khai tại ${restiveRegion.name}`,
      detail: `Áp lực ly khai tại ${restiveRegion.name} đã lên ${round1(restiveRegion.separatism)}%.`,
      suggestedAction: 'Phân bổ đầu tư vùng hoặc đối thoại nhượng bộ quyền tự chủ.',
    });
  }

  // 5. Đối ngoại
  if (state.core.diplomacy < 35) {
    insights.push({
      id: 'dip-tense-power',
      severity: 'warning',
      domain: 'diplomacy',
      title: 'Vị thế đối ngoại suy giảm mạnh',
      detail: `Chỉ số Ngoại giao chỉ còn ${round1(state.core.diplomacy)}%, dễ gặp bất lợi khi đàm phán hiệp ước.`,
      suggestedAction: 'Cử phái đoàn công du hoặc tận dụng kỹ năng Học thuyết Đối ngoại để cải thiện quan hệ.',
    });
  }

  // Lọc theo Cấp bậc & Chuyên ngành
  const visiblePool = profile.revealHiddenStats
    ? insights
    : insights.filter((i) => !i.isHiddenIntel);

  const sorted = sortInsights(visiblePool);

  if (profile.tier === 1) {
    return sorted.slice(0, profile.maxInsights);
  }

  if (profile.tier === 2) {
    const inDomain = sorted.filter((i) => i.domain === profile.domain);
    const outDomain = sorted.filter((i) => i.domain !== profile.domain && i.severity === 'critical');
    return [...inDomain, ...outDomain.slice(0, 1)].slice(0, profile.maxInsights);
  }

  // Cấp 3: Toàn bộ
  return sorted;
}

export function hireAdvisor(state: GameState, advisorId: string): GameState {
  const profile = ADVISOR_MAP[advisorId];
  if (!profile) return state;
  if (state.resources.politicalCapital < profile.hirePcCost) return state;

  const next = structuredClone(state);
  next.resources.politicalCapital = Math.max(
    0,
    round1(next.resources.politicalCapital - profile.hirePcCost),
  );
  next.advisor = {
    activeAdvisorId: advisorId,
    hiredTurn: next.calendar.turn,
    tenureTurns: 0,
    shadowInfluence: 0,
  };
  return next;
}

export function dismissAdvisor(state: GameState, method: 'amicable' | 'abrupt'): GameState {
  const activeId = state.advisor?.activeAdvisorId;
  if (!activeId) return state;
  const profile = ADVISOR_MAP[activeId];
  const next = structuredClone(state);

  if (profile) {
    if (method === 'amicable') {
      const pcCost = Math.max(3, Math.round(profile.hirePcCost * 0.4));
      const cashCost = round1(profile.upkeepPerQuarter * 2);
      next.resources.politicalCapital = Math.max(0, round1(next.resources.politicalCapital - pcCost));
      next.resources.treasury = Math.max(0, round1(next.resources.treasury - cashCost));
    } else {
      const shadowExtra = Math.round((next.advisor?.shadowInfluence ?? 0) * 0.25);
      const penalty = Math.round((profile.dismissalRisk + shadowExtra) * 0.4);
      next.hidden.undergroundPressure = clamp(
        round1(next.hidden.undergroundPressure + penalty),
        0,
        100,
      );
    }
  }

  next.advisor = {
    activeAdvisorId: null,
    hiredTurn: null,
    tenureTurns: 0,
    shadowInfluence: 0,
  };
  return next;
}

export function tickAdvisor(state: GameState): GameState {
  const activeId = state.advisor?.activeAdvisorId;
  if (!activeId) return state;
  const profile = ADVISOR_MAP[activeId];
  if (!profile) return state;

  const next = structuredClone(state);
  next.resources.treasury = Math.max(0, round1(next.resources.treasury - profile.upkeepPerQuarter));

  const adv = next.advisor ?? {
    activeAdvisorId: activeId,
    hiredTurn: next.calendar.turn,
    tenureTurns: 0,
    shadowInfluence: 0,
  };
  adv.tenureTurns += 1;
  if (profile.sideEffects.shadowInfluencePerTurn) {
    adv.shadowInfluence = clamp(
      adv.shadowInfluence + profile.sideEffects.shadowInfluencePerTurn,
      0,
      100,
    );
  }
  next.advisor = adv;

  const fx = profile.sideEffects;
  if (fx.ruleOfLawPerTurn) {
    next.core.ruleOfLaw = clamp(round1(next.core.ruleOfLaw + fx.ruleOfLawPerTurn), 0, 100);
  }
  if (fx.stateCapturePerTurn && next.bureaucracy) {
    next.bureaucracy.stateCapture = clamp(
      round1((next.bureaucracy.stateCapture ?? 0) + fx.stateCapturePerTurn),
      0,
      100,
    );
  }
  if (fx.cabinetLoyaltyPerTurn && next.cabinet?.ministers) {
    for (const m of Object.values(next.cabinet.ministers)) {
      m.loyalty = clamp(round1(m.loyalty + fx.cabinetLoyaltyPerTurn), 0, 100);
    }
  }
  if (fx.unionApprovalPerTurn && next.factions?.labor) {
    next.factions.labor.approval = clamp(
      round1(next.factions.labor.approval + fx.unionApprovalPerTurn),
      0,
      100,
    );
  }
  if (fx.hardlinerApprovalPerTurn && next.factions?.military) {
    next.factions.military.approval = clamp(
      round1(next.factions.military.approval + fx.hardlinerApprovalPerTurn),
      0,
      100,
    );
  }
  if (fx.oligarchPowerPerTurn && next.factions?.oligarchs) {
    next.factions.oligarchs.power = clamp(
      round1(next.factions.oligarchs.power + fx.oligarchPowerPerTurn),
      0,
      100,
    );
  }
  if (fx.fdiBonus && next.industrial) {
    next.industrial.fdiStock = round1((next.industrial.fdiStock ?? 0) + fx.fdiBonus);
  }

  return next;
}
