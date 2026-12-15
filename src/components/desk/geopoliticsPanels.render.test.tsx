import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';

function mockStore(game: ReturnType<typeof createInitialState>) {
  const actions = new Proxy({}, { get: () => vi.fn(() => ({ ok: true })) });
  vi.doMock('@/store/useGameStore', () => ({
    useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
      selector({ game, ...actions }),
  }));
}

describe('v2.6 geopolitics panels server rendering', () => {
  it('DiplomacyPanel renders without runtime errors', async () => {
    vi.resetModules();
    mockStore(createInitialState({ ...NATION_PRESETS[0].setup, seed: 2601 }));
    const { DiplomacyPanel } = await import('./DiplomacyPanel');
    const html = renderToStaticMarkup(<DiplomacyPanel />);
    expect(html).toContain('Vị thế Pháp lý');
    expect(html).toContain('Học thuyết Đối ngoại Hiện hành');
    expect(html).toContain('Kích hoạt Kỹ năng Đặc thù');
    expect(html).toContain('Công du / Đón tiếp Nguyên thủ');
    const buttonLabels=[...html.matchAll(/<button[^>]*>(.*?)<\/button>/gs)].map((match)=>match[1].replace(/<[^>]*>/g,' ')).join(' ');
    expect(buttonLabels).not.toMatch(/\b(?:Activate|Switch|Doctrine|Panda|Wolf)\b/i);
    expect(buttonLabels).not.toMatch(/\b(?:Summit|Treaty|Ratify|Visit)\b/i);
  });

  it('SecurityPanel renders without runtime errors', async () => {
    vi.resetModules();
    mockStore(createInitialState({ ...NATION_PRESETS[0].setup, seed: 2602 }));
    const { SecurityPanel } = await import('./SecurityPanel');
    const html = renderToStaticMarkup(<SecurityPanel />);
    expect(html).toContain('Quân đội');
  });

  it('SecurityPanel render tĩnh khu vực chiến tranh và bốn lựa chọn hội nghị hòa bình', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 2606 });
    game.warfare = {
      phase: 'peaceConference', conflictLevel: 'border_limited', casusBelli: 'minorityProtection',
      mobilization: 'standing', turnsAtWar: 4, victoryPoints: 61, warExhaustion: 16,
      internationalAlert: 10, ammunition: 52, drones: 60, electronicWarfare: 50,
      frontline: 30, occupiedRegions: [], peaceConferenceAvailable: true, postwarPolicy: null,
      wartimeEconomy: false, sanctionsActive: false, frozenForeignReserves: 0,
      swiftDisconnected: false, iccWarrant: false, stimsonDoctrineLocked: false,
    };
    mockStore(game);
    const { SecurityPanel } = await import('./SecurityPanel');
    const html = renderToStaticMarkup(<SecurityPanel />);
    expect(html).toContain('Hội nghị hòa bình');
    expect(html).toContain('Điểm thắng lợi');

    const { PeaceConferenceOptions } = await import('@/components/warfare/PeaceConferenceModal');
    const optionsHtml = renderToStaticMarkup(<PeaceConferenceOptions onResolve={vi.fn()} />);
    expect(optionsHtml).toContain('Hội nghị Hòa bình');
    expect(optionsHtml).toContain('Sáp nhập trực tiếp');
    expect(optionsHtml).toContain('Lập chính quyền vùng đệm');
    expect(optionsHtml).toContain('Chiếm đóng quân sự tạm thời');
    expect(optionsHtml).toContain('Đổi đất lấy nhượng bộ');
    expect(optionsHtml).not.toMatch(/>\s*(?:Annex|Puppet|Occupation|Land for Concessions)\s*</i);
  });

  it('SummitDialog render tĩnh tiếng Việt và không hiển thị nhãn nút tiếng Anh', async()=>{
    vi.resetModules();mockStore(createInitialState({...NATION_PRESETS[0].setup,seed:2603}));
    const {SummitDialog}=await import('@/components/desk/SummitDialog');
    const html=renderToStaticMarkup(<SummitDialog/>);
    expect(html).toContain('Công du / Đón tiếp Nguyên thủ');
    expect(html).toContain('aria-haspopup="dialog"');
    const labels=[...html.matchAll(/<button[^>]*>(.*?)<\/button>/gs)].map(match=>match[1].replace(/<[^>]*>/g,' ')).join(' ');
    expect(labels).not.toMatch(/\b(?:Summit|Treaty|Ratify|Visit|Accept|Side Letter)\b/i);
  });

  it('SummitDialog mở sẵn các bước 3 và 4 không còn chuỗi cũ và hiển thị đúng vai trò Nguyên thủ', async () => {
    vi.resetModules();
    const stateStep3 = createInitialState({ ...NATION_PRESETS[0].setup, seed: 2604 });
    stateStep3.diplomacy.pendingSummit = {
      nationId: 'valeria',
      role: 'outbound',
      level: 'state',
      step: 'rivalReaction',
      treatyId: 'cleanNetworkAiDeal',
      strategy: 'accept',
      expectedSupport: 52,
      ratificationSupport: 48,
      rivalNationId: 'korsakov',
      rivalReactionType: 'warningSanction',
      rivalRelationDelta: -10,
      rivalSupportDelta: -3,
      rivalResponse: 'Cộng hòa Đế quốc Korsakov gửi công hàm cảnh báo.',
    };
    mockStore(stateStep3);
    const { SummitDialogBody: SummitDialogStep3 } = await import('@/components/desk/SummitDialog');
    const htmlStep3 = renderToStaticMarkup(<SummitDialogStep3 />);
    expect(htmlStep3).toContain('Chuyển sang Quốc hội phê chuẩn');
    expect(htmlStep3).toContain('Cảnh báo &amp; Siết van');
    expect(htmlStep3).not.toContain('Tính phản ứng của đối thủ');

    vi.resetModules();
    const stateStep4 = createInitialState({ ...NATION_PRESETS[0].setup, seed: 2605 });
    stateStep4.diplomacy.pendingSummit = {
      nationId: 'valeria',
      role: 'outbound',
      level: 'official',
      step: 'ratification',
      treatyId: 'greenEconomicPartnership',
      strategy: 'accept',
      expectedSupport: 55,
      ratificationSupport: 48,
    };
    mockStore(stateStep4);
    const { SummitDialogBody: SummitDialogStep4 } = await import('@/components/desk/SummitDialog');
    const htmlStep4 = renderToStaticMarkup(<SummitDialogStep4 />);
    expect(htmlStep4).toContain('Tổng ngân sách đền bù nhóm chịu thiệt:');
    expect(htmlStep4).toContain('Đưa ra Quốc hội biểu quyết');
    expect(htmlStep4).toContain('Rút lại hiệp ước');
    expect(htmlStep4).toContain('Áp dụng tạm thời bằng Sắc lệnh');
    expect(htmlStep4).not.toContain('0 Ngân khố');
    expect(htmlStep4).not.toContain('Bỏ phiếu chống');
  });
});
