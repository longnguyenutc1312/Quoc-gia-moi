import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_EVENTS,
  AI_DIGITAL_ERA_EVENTS,
  DOCTRINE_EVENTS,
  SUMMIT_DIPLOMACY_EVENTS,
  ASYMMETRIC_SCENARIOS,
  CABINET_EVENTS,
  CODEX_LIST,
  CODEX_MAP,
  CONFLICT_MEMOS,
  CONSTITUTIONAL_REVIEWS,
  CRISES,
  DILEMMAS,
  ECONOMIC_MIRACLES_TRAPS_EVENTS,
  CONSTITUTIONAL_CRISIS_EVENTS,
  DIPLOMACY_EVENTS,
  ELECTORAL_SYSTEMS,
  EXILE_EVENTS,
  GAME_MODES,
  HYBRID_GEOPOLITICS_EVENTS,
  HEADLINES_DATA,
  LEGACY_ARCHETYPES,
  LEGAL_SYSTEMS,
  MINISTER_POOL,
  MULTIPOLAR_EVENTS,
  NATIONS,
  NATION_PRESETS,
  NEWBORN_EVENTS,
  ORGANIZATIONS,
  PHASE6_EVENTS,
  POLICIES,
  REGIMES,
  STATE_STRUCTURES,
  SHADOW_STATE_CAPTURE_EVENTS,
  URBAN_HOUSING_WELFARE_EVENTS,
  SOCIETY_CULTURE_EVENTS,
  DISASTER_ENV_AGRI_EVENTS,
  POLITICS_SCANDAL_EVENTS,
  BORDER_GLOBAL_LIFE_EVENTS,
  PPP_INFRA_EVENTS,
} from '@/data';
import {
  CabinetEventListSchema,
  CodexListSchema,
  ConflictMemoListSchema,
  CrisisListSchema,
  DilemmaListSchema,
  DiplomacyEventListSchema,
  EconomicMiraclesTrapsEventListSchema,
  ConstitutionalCrisisPackSchema,
  ExileEventListSchema,
  HeadlinesDataSchema,
  HybridGeopoliticsEventListSchema,
  MultipolarEventListSchema,
  NewbornEventListSchema,
  Phase6EventListSchema,
  PolicyListSchema,
  UrbanHousingWelfarePackSchema,
  ShadowStateCapturePackSchema,
  AiDigitalEraPackSchema,
  DoctrineEventListSchema,
  SummitDiplomacyEventListSchema,
  SocietyCulturePackSchema,
  DisasterEnvAgriPackSchema,
  PoliticsScandalPackSchema,
  BorderGlobalLifePackSchema,
  PppInfraEventListSchema,
} from '@/data/schemas';
import { validateSetup } from '@/engine/setup/validateSetup';

function extractCodexLinks(text: string): Array<{ id: string; label: string }> {
  const links: Array<{ id: string; label: string }> = [];
  const regex = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match[1] === 'codexId') continue;
    links.push({ id: match[1], label: match[2] });
  }
  return links;
}

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(json|ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
      results.push(full);
    }
  }
  return results;
}

describe('data integrity', () => {
  it('6 thẻ Học thuyết hợp lệ, đủ liên kết Codex và không trùng ID Codex', () => {
    expect(DoctrineEventListSchema.safeParse(DOCTRINE_EVENTS).success).toBe(true);
    expect(DOCTRINE_EVENTS).toHaveLength(6);
    expect(new Set(CODEX_LIST.map((entry) => entry.id)).size).toBe(CODEX_LIST.length);
    const texts=DOCTRINE_EVENTS.flatMap((card)=>[card.body,...card.options.map((option)=>option.description)]);
    const links=texts.flatMap((text)=>extractCodexLinks(text));
    expect(links.length).toBeGreaterThan(0);
    for(const {id} of links)expect(CODEX_MAP[id],`Thiếu Codex ${id}`).toBeDefined();
  });
  it('6 thẻ Ngoại giao Thượng đỉnh hợp lệ, đủ 9 Codex mới và không trùng mã Codex',()=>{
    expect(SummitDiplomacyEventListSchema.safeParse(SUMMIT_DIPLOMACY_EVENTS).success).toBe(true);
    expect(SUMMIT_DIPLOMACY_EVENTS).toHaveLength(6);
    expect(SUMMIT_DIPLOMACY_EVENTS.every(card=>card.options.length===3)).toBe(true);
    const required=['dieu_khoan_thuoc_doc','tap_thang_win_set','nghich_ly_yeu_the','giam_sat_nguoi_dung_cuoi','chien_luoc_chem_nem','vien_tro_rang_buoc','trong_tai_isds','hoi_am_hai_cap_do','rui_ro_cuon_vao_xung_dot'];
    for(const id of required)expect(CODEX_MAP[id],`Thiếu Codex ${id}`).toBeDefined();
    const ids=CODEX_LIST.map(item=>item.id);expect(new Set(ids).size).toBe(ids.length);
    const links=SUMMIT_DIPLOMACY_EVENTS.flatMap(card=>[card.body,...card.options.map(option=>option.description)]).flatMap(extractCodexLinks);
    expect(links.length).toBeGreaterThan(0);for(const {id} of links)expect(CODEX_MAP[id],`Thiếu liên kết Codex ${id}`).toBeDefined();
  });
  it('codex.json hợp lệ theo Zod schema và có tối thiểu 45 mục', () => {
    const parsed = CodexListSchema.safeParse(CODEX_LIST);
    expect(parsed.success).toBe(true);
    expect(CODEX_LIST.length).toBeGreaterThanOrEqual(45);
    const foreignDoctrineCodex=['ngoai_giao_cay_tre','bebas_aktif','da_lien_ket','phan_lan_hoa','con_tom_doc','hieu_ung_brussels','ngoai_giao_soi_chien','ngoai_giao_giao_dich'];
    expect(new Set(CODEX_LIST.map((entry)=>entry.id)).size).toBe(CODEX_LIST.length);
    for(const id of foreignDoctrineCodex)expect(CODEX_MAP[id]?.category,`Sai/thiếu mục Codex ${id}`).toBe('quocTe');
  });

  it('mọi liên kết [[codexId|...]] trong toàn bộ dữ liệu và UI đều tồn tại trong CODEX_MAP và không gán nhầm thuật ngữ', () => {
    const allTexts = [
      ...STATE_STRUCTURES.map((i) => i.description),
      ...REGIMES.map((i) => i.description),
      ...ELECTORAL_SYSTEMS.map((i) => i.description),
      ...CONSTITUTIONAL_REVIEWS.map((i) => i.description),
      ...LEGAL_SYSTEMS.map((i) => i.description),
      ...GAME_MODES.map((i) => i.description),
      ...POLICIES.map((p) => p.description),
      ...ALL_EVENTS.flatMap((ev) => [
        ev.body,
        ...ev.options.map((o) => o.label),
        ...ev.options.map((o) => o.description),
        ...(ev.systemNotes ?? []).map((n) => n.text),
      ]),
    ];

    for (const ev of ALL_EVENTS) {
      for (const opt of ev.options) {
        const allEffects = [
          ...opt.effects,
          ...(opt.chance ? [...opt.chance.success, ...opt.chance.failure] : []),
          ...(opt.setupModifiers ?? []).flatMap((m) => m.effects),
        ];
        for (const eff of allEffects) {
          if (eff.kind === 'treasury') {
            expect(
              Math.abs(eff.pctAnnualRevenue),
              `Sự kiện ${ev.id}/${opt.id} có pctAnnualRevenue=${eff.pctAnnualRevenue} vượt thang thập phân [-1, 1]`,
            ).toBeLessThanOrEqual(1);
          }
        }
      }
    }

    const files = collectSourceFiles(path.resolve(__dirname, '..'));
    for (const file of files) {
      allTexts.push(fs.readFileSync(file, 'utf8'));
    }

    const forbiddenMismatches: Array<{ labelPattern: RegExp; wrongId: string }> = [
      { labelPattern: /fdi/i, wrongId: 'unclos_1982' },
      { labelPattern: /^eez$/i, wrongId: 'unclos_1982' },
      { labelPattern: /kỳ lân/i, wrongId: 'unclos_1982' },
    ];

    for (const text of allTexts) {
      for (const { id, label } of extractCodexLinks(text)) {
        expect(CODEX_MAP[id], `Thiếu codex id: ${id} (nhãn: ${label})`).toBeDefined();
        for (const rule of forbiddenMismatches) {
          if (rule.labelPattern.test(label)) {
            expect(id, `Gắn nhầm codex "${id}" cho nhãn "${label}"`).not.toBe(rule.wrongId);
          }
        }
      }
    }
  });

  it('12 thẻ Kỳ tích & Cạm bẫy Kinh tế hợp lệ, mọi liên kết Codex đều được đăng ký', () => {
    expect(EconomicMiraclesTrapsEventListSchema.safeParse(ECONOMIC_MIRACLES_TRAPS_EVENTS).success).toBe(true);
    expect(ECONOMIC_MIRACLES_TRAPS_EVENTS).toHaveLength(12);
    const linkedIds = ECONOMIC_MIRACLES_TRAPS_EVENTS.flatMap((card) => [
      ...extractCodexLinks(card.body).map((link) => link.id),
      ...card.options.flatMap((option) => extractCodexLinks(option.description).map((link) => link.id)),
    ]);
    expect(linkedIds.length).toBeGreaterThan(0);
    for (const id of linkedIds) expect(CODEX_MAP[id], `Thiếu Codex ${id}`).toBeDefined();
  });

  it('8 thẻ Khủng hoảng Hiến pháp hợp lệ và mọi liên kết Codex đều tồn tại', () => {
    expect(ConstitutionalCrisisPackSchema.safeParse(CONSTITUTIONAL_CRISIS_EVENTS).success).toBe(true);
    expect(CONSTITUTIONAL_CRISIS_EVENTS).toHaveLength(8);
    const linked = CONSTITUTIONAL_CRISIS_EVENTS.flatMap((card) => [card.body, ...card.options.map((option) => option.description)]);
    for (const text of linked) {
      for (const { id } of extractCodexLinks(text)) expect(CODEX_MAP[id], `Thiếu Codex ${id}`).toBeDefined();
    }
  });

  it('8 thẻ Địa chính trị Lai hợp lệ, có đầy đủ điều kiện/systemNotes/options/effects và Codex', () => {
    expect(HybridGeopoliticsEventListSchema.safeParse(HYBRID_GEOPOLITICS_EVENTS).success).toBe(true);
    expect(HYBRID_GEOPOLITICS_EVENTS).toHaveLength(8);
    expect(HYBRID_GEOPOLITICS_EVENTS.every((card) => card.conditions.length > 0)).toBe(true);
    expect(HYBRID_GEOPOLITICS_EVENTS.every((card) => (card.systemNotes?.length ?? 0) > 0)).toBe(true);
    expect(HYBRID_GEOPOLITICS_EVENTS.every((card) => card.options.every((option) => option.effects.length > 0))).toBe(true);
    const linked = HYBRID_GEOPOLITICS_EVENTS.flatMap((card) => [card.body, ...card.options.map((option) => option.description)]);
    for (const text of linked) {
      for (const { id } of extractCodexLinks(text)) expect(CODEX_MAP[id], `Thiếu Codex ${id}`).toBeDefined();
    }
  });

  it('8 thẻ Đô thị, Nhà ở & Phúc lợi hợp lệ, có ID duy nhất và Codex đầy đủ', () => {
    expect(UrbanHousingWelfarePackSchema.safeParse(URBAN_HOUSING_WELFARE_EVENTS).success).toBe(true);
    expect(URBAN_HOUSING_WELFARE_EVENTS).toHaveLength(8);
    expect(URBAN_HOUSING_WELFARE_EVENTS.every((card) => card.conditions.length > 0)).toBe(true);
    expect(URBAN_HOUSING_WELFARE_EVENTS.every((card) => (card.systemNotes?.length ?? 0) > 0)).toBe(true);
    expect(URBAN_HOUSING_WELFARE_EVENTS.every((card) => card.options.every((option) => option.effects.length > 0))).toBe(true);
    const ids = URBAN_HOUSING_WELFARE_EVENTS.map((card) => card.id);
    expect(new Set(ids).size).toBe(8);
    const linked = URBAN_HOUSING_WELFARE_EVENTS.flatMap((card) => [card.body, ...card.options.map((option) => option.description)]);
    const linkedIds = linked.flatMap((text) => extractCodexLinks(text).map(({ id }) => id));
    expect(linkedIds.length).toBeGreaterThan(0);
    for (const id of linkedIds) expect(CODEX_MAP[id], `Thiếu Codex ${id}`).toBeDefined();
    expect([...new Set(linkedIds)].sort()).toEqual([
      'ba_lan_ranh_do',
      'bao_hiem_cham_soc_dai_han',
      'boi_so_gia_nha',
      'do_thi_nen_tod',
      'phan_khu_mac_dinh',
      'quy_huu_tri_payg',
      'quy_luat_sat_sieu_du_an',
      'tai_chinh_dat_dai',
    ]);
    const newRequiredCodexIds = [
      'boi_so_gia_nha',
      'tai_chinh_dat_dai',
      'do_thi_nen_tod',
      'phan_khu_mac_dinh',
      'ba_lan_ranh_do',
      'quy_luat_sat_sieu_du_an',
      'quy_huu_tri_payg',
      'bao_hiem_cham_soc_dai_han',
    ];
    for (const id of newRequiredCodexIds) expect(CODEX_MAP[id], `Thiếu Codex bắt buộc ${id}`).toBeDefined();
    const idsInAllEvents = ALL_EVENTS.map((card) => card.id);
    expect(new Set(idsInAllEvents).size).toBe(idsInAllEvents.length);
  });

  it('6 thẻ Kinh tế ngầm & Thâu tóm Nhà nước hợp lệ, đủ tám thuật ngữ Codex bắt buộc', () => {
    expect(ShadowStateCapturePackSchema.safeParse(SHADOW_STATE_CAPTURE_EVENTS).success).toBe(true);
    expect(SHADOW_STATE_CAPTURE_EVENTS).toHaveLength(6);
    expect(SHADOW_STATE_CAPTURE_EVENTS.every((card) => card.conditions.length > 0)).toBe(true);
    expect(SHADOW_STATE_CAPTURE_EVENTS.every((card) => card.options.length >= 2 && card.options.every((option) => option.effects.length > 0))).toBe(true);
    const requiredIds = [
      'thau_tom_nha_nuoc',
      'chinh_thuc_hoa_qua_som',
      'so_sai',
      'aca_chot_chan_hien_dinh',
      'qdmtt',
      'goi_thoa_thuan_song_hanh_2026',
      'uu_dai_thue_dua_tren_thuc_chat',
      'chu_so_huu_huong_loi',
    ];
    expect(new Set(requiredIds).size).toBe(8);
    for (const id of requiredIds) expect(CODEX_MAP[id], `Thiếu Codex bắt buộc ${id}`).toBeDefined();
    const linked = SHADOW_STATE_CAPTURE_EVENTS.flatMap((card) => [
      card.body,
      ...card.options.map((option) => option.description),
      ...(card.systemNotes ?? []).map((note) => note.text),
    ]);
    const linkedIds = linked.flatMap((text) => extractCodexLinks(text).map(({ id }) => id));
    expect(new Set(linkedIds).size).toBe(8);
    expect([...new Set(linkedIds)].sort()).toEqual([...requiredIds].sort());
    for (const id of linkedIds) expect(CODEX_MAP[id], `Thiếu Codex ${id}`).toBeDefined();
  });

  it('6 thẻ Quản trị Kỷ nguyên AI hợp lệ, đủ ba lựa chọn và tám Codex bắt buộc duy nhất', () => {
    expect(AiDigitalEraPackSchema.safeParse(AI_DIGITAL_ERA_EVENTS).success).toBe(true);
    expect(AI_DIGITAL_ERA_EVENTS).toHaveLength(6);
    expect(AI_DIGITAL_ERA_EVENTS.every((card) => card.options.length === 3)).toBe(true);
    expect(AI_DIGITAL_ERA_EVENTS.every((card) => card.conditions.length > 0)).toBe(true);
    expect(AI_DIGITAL_ERA_EVENTS.every((card) => (card.systemNotes?.length ?? 0) > 0)).toBe(true);
    const requiredIds = [
      'junior_pipeline_freeze',
      'generative_solow_paradox',
      'ai_capex_import_leakage',
      'bank_disintermediation',
      'quasi_robot_tax',
      'reskilling_lag',
      'unicorn_flight',
      'data_sovereignty_gatekeeper_monopoly',
    ];
    expect(new Set(requiredIds).size).toBe(8);
    for (const id of requiredIds) expect(CODEX_MAP[id], `Thiếu Codex bắt buộc ${id}`).toBeDefined();
    const linked = AI_DIGITAL_ERA_EVENTS.flatMap((card) => [
      card.body,
      ...card.options.map((option) => option.description),
      ...(card.systemNotes ?? []).map((note) => note.text),
    ]);
    const linkedIds = linked.flatMap((text) => extractCodexLinks(text).map(({ id }) => id));
    expect(new Set(linkedIds).size).toBe(8);
    expect([...new Set(linkedIds)].sort()).toEqual([...requiredIds].sort());
    for (const id of linkedIds) expect(CODEX_MAP[id], `Thiếu Codex ${id}`).toBeDefined();
    const ids = ALL_EVENTS.map((card) => card.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('mọi thẻ sự kiện có ID duy nhất trên toàn bộ ALL_EVENTS', () => {
    const ids = ALL_EVENTS.map((card) => card.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('dữ liệu Phase 1-4 (policies, conflictMemos, dilemmas, crises, diplomacy, nations, orgs) đạt chuẩn', () => {
    expect(PolicyListSchema.safeParse(POLICIES).success).toBe(true);
    expect(POLICIES.length).toBe(30);

    expect(ConflictMemoListSchema.safeParse(CONFLICT_MEMOS).success).toBe(true);
    expect(CONFLICT_MEMOS.length).toBeGreaterThanOrEqual(6);

    expect(DilemmaListSchema.safeParse(DILEMMAS).success).toBe(true);
    expect(DILEMMAS.length).toBeGreaterThanOrEqual(20);

    expect(CrisisListSchema.safeParse(CRISES).success).toBe(true);
    expect(CRISES.length).toBe(5);

    expect(DiplomacyEventListSchema.safeParse(DIPLOMACY_EVENTS).success).toBe(true);
    expect(DIPLOMACY_EVENTS.length).toBeGreaterThanOrEqual(6);

    expect(NewbornEventListSchema.safeParse(NEWBORN_EVENTS).success).toBe(true);
    expect(NEWBORN_EVENTS.length).toBeGreaterThanOrEqual(8);

    expect(Phase6EventListSchema.safeParse(PHASE6_EVENTS).success).toBe(true);
    expect(PHASE6_EVENTS.length).toBeGreaterThanOrEqual(9);

    expect(CabinetEventListSchema.safeParse(CABINET_EVENTS).success).toBe(true);
    expect(CABINET_EVENTS.length).toBeGreaterThanOrEqual(6);

    expect(ExileEventListSchema.safeParse(EXILE_EVENTS).success).toBe(true);
    expect(EXILE_EVENTS.length).toBeGreaterThanOrEqual(8);

    expect(MultipolarEventListSchema.safeParse(MULTIPOLAR_EVENTS).success).toBe(true);
    expect(MULTIPOLAR_EVENTS.length).toBeGreaterThanOrEqual(4);

    expect(ASYMMETRIC_SCENARIOS.length).toBe(4);

    expect(MINISTER_POOL.length).toBeGreaterThanOrEqual(15);
    expect(MINISTER_POOL.length).toBeLessThanOrEqual(20);
    expect(LEGACY_ARCHETYPES.length).toBeGreaterThanOrEqual(12);
    expect(LEGACY_ARCHETYPES.length).toBeLessThanOrEqual(16);

    expect(NATIONS.length).toBe(6);
    expect(ORGANIZATIONS.length).toBeGreaterThanOrEqual(6);

    expect(HeadlinesDataSchema.safeParse(HEADLINES_DATA).success).toBe(true);
    expect(HEADLINES_DATA.templates.length).toBeGreaterThanOrEqual(12);
  });

  it('tất cả NationPresets đều hợp lệ qua validateSetup', () => {
    expect(NATION_PRESETS.length).toBe(4);
    for (const preset of NATION_PRESETS) {
      const res = validateSetup({ ...preset.setup, seed: 1234 });
      expect(res.valid, `Preset ${preset.id} không hợp lệ`).toBe(true);
    }
  });

  it('4 gói sự kiện mở rộng (98 thẻ) hợp lệ theo Zod, đủ cơ chế và mã Codex', () => {
    const packs = [
      { name: 'societyCulturePack', schema: SocietyCulturePackSchema, cards: SOCIETY_CULTURE_EVENTS, expectedLength: 23, minQueue: 2 },
      { name: 'disasterEnvAgriPack', schema: DisasterEnvAgriPackSchema, cards: DISASTER_ENV_AGRI_EVENTS, expectedLength: 25, minQueue: 3 },
      { name: 'politicsScandalPack', schema: PoliticsScandalPackSchema, cards: POLITICS_SCANDAL_EVENTS, expectedLength: 25, minQueue: 3 },
      { name: 'borderGlobalLifePack', schema: BorderGlobalLifePackSchema, cards: BORDER_GLOBAL_LIFE_EVENTS, expectedLength: 25, minQueue: 3 },
    ];
    for (const pack of packs) {
      expect(pack.schema.safeParse(pack.cards).success, `${pack.name} sai schema`).toBe(true);
      expect(pack.cards, `${pack.name} không đủ ${pack.expectedLength} thẻ`).toHaveLength(pack.expectedLength);
      expect(pack.cards.every((c) => c.options.length === 3), `${pack.name} có thẻ không đủ 3 phương án`).toBe(true);
      const chanceCount = pack.cards.filter((c) => c.options.some((o) => Boolean(o.chance))).length;
      const queueCount = pack.cards.filter((c) =>
        c.options.some((o) => o.effects.some((e) => e.kind === 'queueEvent')),
      ).length;
      const sysNotesCount = pack.cards.filter((c) => (c.systemNotes?.length ?? 0) > 0).length;
      expect(chanceCount, `${pack.name} thiếu thẻ chance`).toBeGreaterThanOrEqual(4);
      expect(queueCount, `${pack.name} thiếu chuỗi queueEvent`).toBeGreaterThanOrEqual(pack.minQueue);
      expect(sysNotesCount, `${pack.name} thiếu systemNotes`).toBeGreaterThanOrEqual(6);
    }
    expect(new Set(ALL_EVENTS.map((e) => e.id)).size).toBe(ALL_EVENTS.length);
  });

  it('gói 4 thẻ sự kiện Hạ tầng PPP (BOT/BT/BOO) hợp lệ theo Zod và đủ 4 mã Codex mới', () => {
    expect(PppInfraEventListSchema.safeParse(PPP_INFRA_EVENTS).success).toBe(true);
    expect(PPP_INFRA_EVENTS).toHaveLength(4);
    const requiredCodex = ['du_an_bot', 'du_an_bt', 'du_an_boo', 'doi_tac_cong_tu_ppp'];
    for (const id of requiredCodex) {
      expect(CODEX_MAP[id], `Thiếu Codex ${id}`).toBeDefined();
      expect(CODEX_MAP[id].category).toBe('kinhTe');
    }
    const texts = PPP_INFRA_EVENTS.flatMap((c) => [
      c.body,
      ...c.options.map((o) => o.description),
    ]);
    const links = texts.flatMap((t) => extractCodexLinks(t));
    expect(links.length).toBeGreaterThan(0);
    for (const { id } of links) {
      expect(CODEX_MAP[id], `Thiếu liên kết Codex ${id}`).toBeDefined();
    }
  });
});
