import type { MediaModelId, NationSetup, Party, SpinId } from '@/types';
import { createRng } from '@/engine/core/rng';
import { generatePartyName } from '@/engine/setup/nameGenerator';

export const PARTY_IDEOLOGY_LABELS: Record<Party['ideology'], string> = {
  left: 'Cánh tả',
  centerLeft: 'Trung tả',
  center: 'Trung dung',
  centerRight: 'Trung hữu',
  right: 'Cánh hữu',
  nationalist: 'Dân tộc',
  regional: 'Địa phương',
  proMother: 'Thân mẫu quốc',
};

export interface MediaModelMeta {
  id: MediaModelId;
  name: string;
  description: string;
  censorshipLevel: number;
  ruleOfLawDelta: number;
  diplomacyDelta: number;
}

export const MEDIA_MODELS: MediaModelMeta[] = [
  {
    id: 'free',
    name: 'Báo chí Tự do & Độc lập',
    description:
      'Báo chí tự do điều tra tham nhũng và sai phạm. Tăng độ chính xác thông tin và uy tín quốc tế, nhưng bê bối dễ bị phanh phui.',
    censorshipLevel: 10,
    ruleOfLawDelta: 1,
    diplomacyDelta: 1,
  },
  {
    id: 'stateCensorship',
    name: 'Truyền thông Nhà nước & Kiểm duyệt',
    description:
      'Độc quyền phát ngôn, dập tắt chỉ trích. Tạo tin ca ngợi một màu nhưng làm suy giảm độ chính xác thông tin và dễ kích hoạt Bẫy Mù.',
    censorshipLevel: 78,
    ruleOfLawDelta: -2,
    diplomacyDelta: -1,
  },
  {
    id: 'oligarchic',
    name: 'Truyền thông Tài phiệt',
    description:
      'Các tập đoàn truyền thông tư nhân nắm dư luận. Không tốn ngân sách, nhưng sẽ phản công dữ dội nếu bạn tăng thuế doanh nghiệp.',
    censorshipLevel: 24,
    ruleOfLawDelta: 0,
    diplomacyDelta: 0,
  },
  {
    id: 'socialMediaWar',
    name: 'Chiến tranh Mạng xã hội',
    description:
      'Định hướng thuật toán và chiến dịch truyền thông số. Phản ứng nhanh và tấn công đối thủ hiệu quả, nhưng phân cực xã hội tăng mạnh.',
    censorshipLevel: 48,
    ruleOfLawDelta: -1,
    diplomacyDelta: -0.5,
  },
];

export const MEDIA_MODEL_MAP: Record<MediaModelId, MediaModelMeta> = Object.fromEntries(
  MEDIA_MODELS.map((m) => [m.id, m]),
) as Record<MediaModelId, MediaModelMeta>;

export interface SpinEffectChip {
  label: string;
  tone: 'positive' | 'negative';
}

export interface SpinOptionMeta {
  id: SpinId;
  name: string;
  pcCost: number;
  description: string;
  effectSummary: string;
  effectChips: SpinEffectChip[];
}

export const SPIN_OPTIONS: SpinOptionMeta[] = [
  {
    id: 'transparent',
    name: 'Minh bạch & Giải trình',
    pcCost: 0,
    description: 'Công bố trung thực số liệu và đối thoại thẳng thắn với công chúng.',
    effectSummary: 'Tin cậy báo chí +3, Pháp quyền +1; bê bối không được che chắn',
    effectChips: [
      { label: 'Tin cậy báo chí +3', tone: 'positive' },
      { label: 'Pháp quyền +1', tone: 'positive' },
      { label: 'Bê bối: Không che chắn', tone: 'negative' },
    ],
  },
  {
    id: 'framing',
    name: 'Định khung Truyền thông',
    pcCost: 4,
    description: 'Đổi tên gọi chính sách nhạy cảm thành "kiến thiết", "tối ưu hóa ngân sách".',
    effectSummary: 'Tín nhiệm +2,5, giảm 30% tác động bất mãn trong Quý',
    effectChips: [
      { label: 'Tín nhiệm +2,5', tone: 'positive' },
      { label: 'Giảm 30% bất mãn Quý', tone: 'positive' },
    ],
  },
  {
    id: 'distraction',
    name: 'Đánh lạc hướng Dư luận',
    pcCost: 6,
    description: 'Tung chủ đề giải trí hoặc căng thẳng đối ngoại nhỏ để kéo sự chú ý khỏi bê bối.',
    effectSummary: 'Giảm 12 điểm Bê bối, Tin cậy -3',
    effectChips: [
      { label: 'Giảm 12 điểm Bê bối', tone: 'positive' },
      { label: 'Tin cậy báo chí -3', tone: 'negative' },
    ],
  },
  {
    id: 'scapegoat',
    name: 'Tìm "Vật tế thần"',
    pcCost: 5,
    description: 'Đổ lỗi khó khăn kinh tế cho quan chức địa phương hoặc thế lực bên ngoài.',
    effectSummary: 'Tín nhiệm +3, Quan chức -5 / Quốc tế -4',
    effectChips: [
      { label: 'Tín nhiệm +3', tone: 'positive' },
      { label: 'Quan chức -5 / Quốc tế -4', tone: 'negative' },
    ],
  },
  {
    id: 'botNetwork',
    name: 'Định hướng Mạng xã hội',
    pcCost: 7,
    description: 'Huy động mạng lưới truyền thông số đẩy thông điệp có lợi và nhấn chìm chỉ trích.',
    effectSummary: 'Tín nhiệm +4,5, Phân cực +5, Tin cậy -4',
    effectChips: [
      { label: 'Tín nhiệm +4,5', tone: 'positive' },
      { label: 'Phân cực +5', tone: 'negative' },
      { label: 'Tin cậy báo chí -4', tone: 'negative' },
    ],
  },
];

export const SPIN_OPTION_MAP: Record<SpinId, SpinOptionMeta> = Object.fromEntries(
  SPIN_OPTIONS.map((s) => [s.id, s]),
) as Record<SpinId, SpinOptionMeta>;

export function createPartiesForSystem(
  setup: NationSetup,
  identityRegionRawNames: readonly string[] = [],
): Party[] {
  const partyRng = createRng((setup.seed || 1) ^ 0x9a71e5);
  const usedNames = new Set<string>();
  const nextName = (ideology: Party['ideology']) =>
    generatePartyName(ideology, setup.regime, partyRng, usedNames, identityRegionRawNames);

  if (setup.electoralSystem === 'none') {
    return [
      {
        id: 'ruling',
        name: nextName('nationalist'),
        color: '#991b1b',
        ideology: 'nationalist',
        seats: 100,
        voteShare: 100,
        inGovernment: true,
        isPlayer: true,
        loyalty: 85,
      },
    ];
  }

  if (setup.electoralSystem === 'pr' || setup.electoralSystem === 'mmp') {
    return [
      {
        id: 'playerParty',
        name: nextName('center'),
        color: '#1e40af',
        ideology: 'center',
        seats: 42,
        voteShare: 41,
        inGovernment: true,
        isPlayer: true,
        loyalty: 82,
      },
      {
        id: 'kingmakerParty',
        name: nextName('centerRight'),
        color: '#d97706',
        ideology: 'centerRight',
        seats: 11,
        voteShare: 11,
        inGovernment: true,
        isPlayer: false,
        loyalty: 66,
      },
      {
        id: 'oppositionMain',
        name: nextName('right'),
        color: '#b91c1c',
        ideology: 'right',
        seats: 24,
        voteShare: 24,
        inGovernment: false,
        isPlayer: false,
        loyalty: 36,
      },
      {
        id: 'oppositionSocial',
        name: nextName('centerLeft'),
        color: '#0f766e',
        ideology: 'centerLeft',
        seats: 18,
        voteShare: 18,
        inGovernment: false,
        isPlayer: false,
        loyalty: 52,
      },
      {
        id: 'regionalParty',
        name: nextName('regional'),
        color: '#7c3aed',
        ideology: 'regional',
        seats: 5,
        voteShare: 6,
        inGovernment: false,
        isPlayer: false,
        loyalty: 48,
      },
    ];
  }

  if (setup.electoralSystem === 'twoRound' || setup.electoralSystem === 'rcv') {
    return [
      {
        id: 'playerParty',
        name: nextName('center'),
        color: '#1e40af',
        ideology: 'center',
        seats: 48,
        voteShare: 44,
        inGovernment: true,
        isPlayer: true,
        loyalty: 80,
      },
      {
        id: 'kingmakerParty',
        name: nextName('centerLeft'),
        color: '#0f766e',
        ideology: 'centerLeft',
        seats: 14,
        voteShare: 16,
        inGovernment: true,
        isPlayer: false,
        loyalty: 68,
      },
      {
        id: 'oppositionMain',
        name: nextName('centerRight'),
        color: '#b91c1c',
        ideology: 'centerRight',
        seats: 27,
        voteShare: 27,
        inGovernment: false,
        isPlayer: false,
        loyalty: 38,
      },
      {
        id: 'nationalistParty',
        name: nextName('nationalist'),
        color: '#6d28d9',
        ideology: 'nationalist',
        seats: 11,
        voteShare: 13,
        inGovernment: false,
        isPlayer: false,
        loyalty: 35,
      },
    ];
  }

  // fptp & electoralCollege
  return [
    {
      id: 'playerParty',
      name: nextName('center'),
      color: '#1e40af',
      ideology: 'center',
      seats: 54,
      voteShare: 49,
      inGovernment: true,
      isPlayer: true,
      loyalty: 80,
    },
    {
      id: 'oppositionMain',
      name: nextName('centerRight'),
      color: '#b91c1c',
      ideology: 'centerRight',
      seats: 36,
      voteShare: 38,
      inGovernment: false,
      isPlayer: false,
      loyalty: 38,
    },
    {
      id: 'oppositionSocial',
      name: nextName('centerLeft'),
      color: '#0f766e',
      ideology: 'centerLeft',
      seats: 10,
      voteShare: 13,
      inGovernment: false,
      isPlayer: false,
      loyalty: 54,
    },
  ];
}
