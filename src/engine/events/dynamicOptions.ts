import type { Effect, EventCard, EventOption, GameState, MinistryId } from '@/types';
import { ADVISOR_MAP } from '@/data';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { computeMinisterEfficiency } from '@/engine/cabinet/efficiency';

export type ContextualOptionSource = 'delegation' | 'institutional' | 'delay';
export type ContextualOptionAction = 'resolve' | 'delay';
export type ContextualDecision = 'intelligenceReview' | 'independentInvestigation' | 'doctrineBargaining' | 'unicornSupport' | 'sovereignWealthFund';

/** Event option enriched for context-sensitive UI rendering. */
export interface ContextualEventOption extends EventOption {
  source: ContextualOptionSource;
  action: ContextualOptionAction;
  unlocked: boolean;
  lockReason?: string;
  /** Optional name and estimated success chance shown for delegated decisions. */
  delegateName?: string;
  successProbability?: number;
  /** The option whose effects are delegated; for UI explanation only. */
  delegatedOptionId?: string;
  decision?: ContextualDecision;
}

const MINISTRY_BY_DECK: Partial<Record<EventCard['deck'], MinistryId>> = {
  dilemma: 'finance', crisis: 'interior', diplomacy: 'foreign', newborn: 'interior',
  exile: 'foreign', multipolar: 'foreign', constitutional: 'justice',
  aiDigitalEra: 'finance', doctrine: 'foreign', summitDiplomacy: 'foreign', conflictMemo: 'defense',
};

function failureEffects(state: GameState, ministry: MinistryId): Effect[] {
  const minister = state.cabinet?.ministers?.[ministry];
  const effects: Effect[] = [{ kind: 'stat', path: 'macro.approval', delta: -3 }];
  if (minister && minister.corrupt >= 50) effects.push({ kind: 'stat', path: 'macro.corruption', delta: 2 });
  if (minister && minister.loyalty < 35) effects.push({ kind: 'stat', path: 'hidden.scandalHeat', delta: 3 });
  return effects;
}

function delegationChance(state: GameState, ministry: MinistryId): number {
  const minister = state.cabinet?.ministers?.[ministry];
  if (!minister) return 0;
  const efficiency = computeMinisterEfficiency(minister); // Eff_M: 0.5–1.5
  const p = 0.25 + (efficiency - 0.5) * 0.25 + (minister.loyalty / 100) * 0.25 - (minister.corrupt / 100) * 0.2;
  return Math.max(0.1, Math.min(0.9, Math.round(p * 100) / 100));
}

/**
 * Adds contextual options for the supplied event. Institution choices are always
 * returned (locked choices carry a Vietnamese lockReason); delegation is included
 * when a corresponding minister exists. A defer option is added once per card.
 */
export function getContextualEventOptions(state: GameState, card: EventCard): ContextualEventOption[] {
  const options: ContextualEventOption[] = [];
  const base = card.options[0];
  const ministry = MINISTRY_BY_DECK[card.deck] ?? 'finance';
  const minister = state.cabinet?.ministers?.[ministry];
  const delegationOption = card.options.find((item) => item.id === 'lawful') ?? base;
  if (minister && delegationOption) {
    const p = delegationChance(state, ministry);
    options.push({
      ...delegationOption,
      effects: [],
      id: `delegate_${ministry}_${card.id}`,
      label: `Ủy quyền ${minister.title} ${minister.name}`,
      description: `Giao Bộ ${ministry} xử lý theo phương án “${delegationOption.label}”. ${minister.title} ${minister.name}: năng lực ${minister.competence}/10, hệ số hiệu suất ${computeMinisterEfficiency(minister).toFixed(2)}, trung thành ${minister.loyalty}/100, tham nhũng ${minister.corrupt}/100. Xác suất thành công ước tính ${Math.round(p * 100)}%.`,
      chance: { p, success: delegationOption.effects, failure: failureEffects(state, ministry) },
      source: 'delegation', action: 'resolve', unlocked: true,
      delegateName: minister.name, successProbability: p, delegatedOptionId: delegationOption.id,
    });
  }

  const derived = computeDerivedModifiers(state.setup);
  const institutionalChoices: Array<Omit<ContextualEventOption, 'source' | 'action'>> = [];
  const isSecurity = card.deck === 'conflictMemo' || /an ninh|quân|biên giới|tình báo/i.test(`${card.title} ${card.body}`);
  const isForeign = card.deck === 'diplomacy' || card.deck === 'summitDiplomacy' || /ngoại giao|đối ngoại|hiệp ước/i.test(`${card.title} ${card.body}`);
  const isEconomic = /kinh tế|đầu tư|doanh nghiệp|tài nguyên/i.test(`${card.title} ${card.body}`) || card.deck === 'aiDigitalEra';
  if (isSecurity) {
    institutionalChoices.push({
      id: `institution_intelligence_${card.id}`, label: 'Yêu cầu tình báo thẩm định kín', tag: 'lawful',
      description: 'Dùng năng lực tình báo để xác minh nguồn tin trước khi công bố quyết sách.',
      effects: [{ kind: 'stat', path: 'resources.intelAccuracy', delta: 3 }, { kind: 'stat', path: 'hidden.scandalHeat', delta: -2 }], stamp: 'ĐÃ PHÊ DUYỆT',
      unlocked: state.resources.intelAccuracy >= 55 || state.security.police.model === 'secretPolice',
      decision: 'intelligenceReview',
      ... (state.resources.intelAccuracy < 55 && state.security.police.model !== 'secretPolice' ? { lockReason: 'Cần Độ chính xác Tình báo từ 55 trở lên hoặc mô hình Cảnh sát Mật.' } : {}),
    });
  } else if (isForeign) {
    institutionalChoices.push({
      id: `institution_doctrine_${card.id}`, label: 'Mặc cả theo học thuyết đối ngoại', tag: 'pragmatic',
      description: 'Đề nghị thỏa hiệp theo đường lối đối ngoại hiện tại, giảm nguy cơ đối đầu nhưng nhượng bộ một phần.',
      effects: [{ kind: 'stat', path: 'core.diplomacy', delta: 2 }, { kind: 'stat', path: 'macro.approval', delta: -1 }], stamp: 'ĐÃ PHÊ DUYỆT',
      unlocked: ['bamboo', 'multiAlignment', 'mediation'].includes(state.diplomacy.doctrine ?? ''),
      decision: 'doctrineBargaining',
      ... (!['bamboo', 'multiAlignment', 'mediation'].includes(state.diplomacy.doctrine ?? '') ? { lockReason: 'Cần học thuyết Cân bằng Linh hoạt, Đa liên kết hoặc Trung gian Hòa giải.' } : {}),
    });
  } else if (isEconomic) {
    institutionalChoices.push({
      id: `institution_swf_${card.id}`, label: 'Cách ly nguồn thu vào Quỹ Tài sản Quốc gia', tag: 'lawful',
      description: 'Dành nguồn lực cho Quỹ Tài sản Quốc gia, giảm áp lực chi tiêu ngắn hạn và tăng năng lực dự phòng.',
      effects: [{ kind: 'flag', flag: 'swf_activate_pending', value: true }, { kind: 'stat', path: 'core.ruleOfLaw', delta: 1 }], stamp: 'ĐÃ PHÊ DUYỆT',
      unlocked: Boolean(state.resourcesClimate),
      decision: 'sovereignWealthFund',
      ... (!state.resourcesClimate ? { lockReason: 'Dữ liệu Quỹ Tài sản Quốc gia chưa được khởi tạo cho phiên chơi này.' } : {}),
    });
    institutionalChoices.push({
      id: `institution_unicorn_${card.id}`, label: 'Bảo lãnh đổi mới cho doanh nghiệp công nghệ', tag: 'pragmatic',
      description: 'Tạo điều kiện để doanh nghiệp công nghệ mở rộng, đổi lại ngân sách phải chịu rủi ro bảo lãnh.',
      effects: [{ kind: 'stat', path: 'industrial.unicorns', delta: 1 }, { kind: 'stat', path: 'macro.corruption', delta: 1 }], stamp: 'ĐÃ PHÊ DUYỆT',
      unlocked: (state.industrial?.coreTech ?? 0) >= 25,
      decision: 'unicornSupport',
      ... ((state.industrial?.coreTech ?? 0) < 25 ? { lockReason: 'Năng lực công nghệ lõi chưa đạt 25 để bảo lãnh doanh nghiệp công nghệ.' } : {}),
    });
  } else {
    institutionalChoices.push({
      id: `institution_inquiry_${card.id}`, label: 'Mở điều tra độc lập có giám sát', tag: 'lawful',
      description: 'Ủy nhiệm cơ quan tư pháp xem xét hồ sơ, bảo toàn chứng cứ và công bố kết luận có kiểm chứng.',
      effects: [{ kind: 'stat', path: 'core.ruleOfLaw', delta: 2 }, { kind: 'stat', path: 'macro.approval', delta: -1 }], stamp: 'ĐÃ PHÊ DUYỆT',
      unlocked: state.core.ruleOfLaw >= 65 || state.bureaucracy.antiCorruptionModel === 'independentAca',
      decision: 'independentInvestigation',
      ... (state.core.ruleOfLaw < 65 && state.bureaucracy.antiCorruptionModel !== 'independentAca' ? { lockReason: 'Cần Pháp quyền từ 65 trở lên hoặc Cơ quan Chống tham nhũng độc lập.' } : {}),
    });
    institutionalChoices.push({
      id: `institution_executive_${card.id}`, label: 'Xử lý theo thẩm quyền hành pháp', tag: 'pragmatic',
      description: 'Vận dụng thẩm quyền hành pháp hiện hành, kèm trách nhiệm giải trình trước cơ quan giám sát.',
      effects: [{ kind: 'stat', path: 'bureaucracy.efficiency', delta: 2 }, { kind: 'stat', path: 'core.ruleOfLaw', delta: -1 }], stamp: 'ĐÃ PHÊ DUYỆT',
      unlocked: derived.capabilities.has('executiveOrder'),
      ... (!derived.capabilities.has('executiveOrder') ? { lockReason: 'Hiến pháp hiện hành không trao quyền ban hành sắc lệnh hành pháp.' } : {}),
    });
  }
  for (const choice of institutionalChoices.slice(0, 2)) options.push({ ...choice, source: 'institutional', action: 'resolve' });

  const delayUsed = state.events.flags[`contextualDelayUsed:${card.id}`] === true;
  const canAffordDelay = state.resources.politicalCapital >= 3;
  options.push({
    id: `delay_${card.id}`,
    label: 'Trì hoãn quyết định một Quý',
    tag: 'pragmatic',
    description: 'Chi 3 Vốn CT để đưa thẻ trở lại bàn nghị sự ở Quý kế tiếp; mỗi thẻ chỉ được trì hoãn một lần.',
    cost: { politicalCapital: 3 }, effects: [], stamp: 'ĐÃ PHÊ DUYỆT',
    source: 'delay', action: 'delay', unlocked: !delayUsed && canAffordDelay,
    ...(delayUsed ? { lockReason: 'Thẻ này đã được trì hoãn một lần.' } : !canAffordDelay ? { lockReason: 'Cần ít nhất 3 Vốn CT để trì hoãn thẻ.' } : {}),
  });
  // Return all contextual candidates, including locked ones. The UI should render at most
  // two additional choices (delegation + the relevant institutional item) and offer delay
  // as a separate persistent action so it remains reachable without hiding core card options.
  const priority = [
    ...options.filter((option) => option.source === 'delegation'),
    ...options.filter((option) => option.source === 'institutional'),
    ...options.filter((option) => option.source === 'delay'),
  ];
  return priority;
}

/** Converts a contextual option to the existing event-system shape if needed by UI code. */
export function asEventOption(option: ContextualEventOption): EventOption {
  const { source: _source, action: _action, unlocked: _unlocked, lockReason: _reason,
    delegateName: _delegate, successProbability: _probability, delegatedOptionId: _base, decision: _decision, ...eventOption } = option;
  return eventOption;
}

/** Advisor tier helper shared by contextual event/debate consumers. */
export function getActiveAdvisorTier(state: GameState): 1 | 2 | 3 | null {
  const id = state.advisor?.activeAdvisorId;
  const profile = id ? ADVISOR_MAP[id] : undefined;
  return profile?.tier ?? null;
}
