export type PixelBadgeId =
  | 'father_of_nation'
  | 'rule_of_law_architect'
  | 'economic_miracle_architect'
  | 'silicon_shield_builder'
  | 'green_transition_pioneer'
  | 'pragmatic_autocrat'
  | 'diplomatic_tightrope_artist'
  | 'austerity_technocrat'
  | 'velvet_reformer'
  | 'bankrupt_populist'
  | 'institutional_gravedigger'
  | 'shadow_of_generals'
  | 'tragic_idealist'
  | 'keeper_of_stagnation'
  | 'milestone_silicon'
  | 'milestone_swf'
  | 'milestone_un'
  | 'milestone_exile'
  | 'milestone_decacorn'
  | 'milestone_green'
  | 'milestone_diplomacy'
  | 'default';

export interface PixelBadgeDefinition {
  id: PixelBadgeId;
  label: string;
  pixels: readonly string[];
}

export const BADGE_PALETTE: Record<string, string> = {
  K: '#1e1b2e', // viền tối
  W: '#f8fafc', // trắng sáng
  S: '#94a3b8', // bạc / thép
  D: '#475569', // xám đậm
  Y: '#facc15', // vàng rực
  G: '#eab308', // vàng đồng
  O: '#f97316', // cam
  R: '#ef4444', // đỏ
  M: '#991b1b', // đỏ sẫm
  E: '#10b981', // ngọc lục bảo
  L: '#4ade80', // xanh lá sáng
  F: '#166534', // xanh lá đậm
  B: '#3b82f6', // xanh dương
  C: '#38bdf8', // xanh lơ / cyan
  N: '#1e3a8a', // xanh hải quân
  I: '#6366f1', // chàm / indigo
  P: '#a855f7', // tím
  T: '#d97706', // hổ phách
  H: '#fde68a', // vàng kem
};

export const PIXEL_BADGES: Record<PixelBadgeId, PixelBadgeDefinition> = {
  // 1. Cha Đẻ Lập Quốc — Lá cờ lập quốc & ngôi sao vàng
  father_of_nation: {
    id: 'father_of_nation',
    label: 'Cha Đẻ Lập Quốc',
    pixels: [
      '................',
      '..KK............',
      '..KYK...........',
      '..KSKKKKKKKKKK..',
      '..KSKRRRRRRRRK..',
      '..KSKRRRYRRRRK..',
      '..KSKRRYYYRRRK..',
      '..KSKRYYYYYRRK..',
      '..KSKRRRYRRRRK..',
      '..KSKRRRRRRRRK..',
      '..KSKKKKKKKKKK..',
      '..KSK...........',
      '..KSK...........',
      '..KSK...........',
      '.KSSSK..........',
      '.KKKKK..........',
    ],
  },

  // 2. Người Kiến Tạo Pháp Quyền — Cán cân công lý vàng
  rule_of_law_architect: {
    id: 'rule_of_law_architect',
    label: 'Người Kiến Tạo Pháp Quyền',
    pixels: [
      '.......KK.......',
      '......KYYK......',
      '.......KK.......',
      '..KKKKKKKKKKKK..',
      '.KYK...KK...KYK.',
      '.K.K...KK...K.K.',
      'K...K..KK..K...K',
      'K...K..KK..K...K',
      'KYYYK..KK..KYYYK',
      '.KKK...KK...KKK.',
      '.......KK.......',
      '.......KK.......',
      '......KGGK......',
      '....KKGGGGKK....',
      '...KGGGGGGGGK...',
      '...KKKKKKKKKK...',
    ],
  },

  // 3. Kiến Trúc Sư Thần Kỳ Kinh Tế — Biểu đồ tăng trưởng & tiền vàng
  economic_miracle_architect: {
    id: 'economic_miracle_architect',
    label: 'Kiến Trúc Sư Thần Kỳ Kinh Tế',
    pixels: [
      '................',
      '............KKK.',
      '...........KYYK.',
      '..........KYYK..',
      '....KK...KYYK...',
      '...KYYK.KYYK....',
      '..KYYYYKYYK..KK.',
      '.KYYK.KYYK..KEEK',
      '.KK...KK....KEEK',
      '.........KK.KEEK',
      '......KK.KBKKEEK',
      '...KK.KBKKBKKEEK',
      '.K.KBKKBKKEEK..K',
      '.K.KBKKBKKEEK..K',
      '.KKKKKKKKKKKKKKK',
      '................',
    ],
  },

  // 4. Người Xây Lá Chắn Silicon — Khiên vi mạch phát sáng
  silicon_shield_builder: {
    id: 'silicon_shield_builder',
    label: 'Người Xây Lá Chắn Silicon',
    pixels: [
      '................',
      '..KKKKKKKKKKKK..',
      '.KNNNNNNNNNNNNK.',
      '.KNCWWCCCCWWCNK.',
      '.KNCWCCCCCCWCNK.',
      '.KNCCKCCCCKCCNK.',
      '.KNCCKYYYYKCCNK.',
      '.KNCCKYKKYKCCNK.',
      '.KNCCKYKKYKCCNK.',
      '..KNCKYYYYKCNK..',
      '..KNCCKKKKCCNK..',
      '...KNCCCCCCNK...',
      '....KNNCCNNK....',
      '.....KNNNNK.....',
      '......KKKK......',
      '................',
    ],
  },

  // 5. Nhà Tiên Phong Chuyển Đổi Xanh — Lá xanh & mặt trời
  green_transition_pioneer: {
    id: 'green_transition_pioneer',
    label: 'Nhà Tiên Phong Chuyển Đổi Xanh',
    pixels: [
      '................',
      '..KKK...........',
      '.KYYYK....KKKK..',
      '.KYYYK..KKLLLLK.',
      '..KKK..KLLLEEEK.',
      '......KLLLEEEFK.',
      '.....KLLLEEEFFK.',
      '....KLLLEEEFFK..',
      '...KLLLEEEFFK...',
      '...KLLKKEFFK....',
      '...KLLKFFKK.....',
      '....KKKFK.......',
      '.....KFK........',
      '....KFFK........',
      '....KKKK........',
      '................',
    ],
  },

  // 6. Bạo Chúa Thực Dụng — Vương miện sắt & ngọc hổ phách
  pragmatic_autocrat: {
    id: 'pragmatic_autocrat',
    label: 'Bạo Chúa Thực Dụng',
    pixels: [
      '................',
      '................',
      '..KK...KK...KK..',
      '.KSSK.KYYK.KSSK.',
      '.KSSK.KYYK.KSSK.',
      '.KSSSKSSSSKSSSK.',
      '.KSDSSSSSSSSDSK.',
      '.KSDYYSSSSYYDSK.',
      '.KSDSSSSSSSSDSK.',
      '.KDDDDDDDDDDDDK.',
      '.KGGGGGGGGGGGGK.',
      '.KKKKKKKKKKKKKK.',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  // 7. Nghệ Sĩ Đi Dây Ngoại Giao — Chim bồ câu hòa bình
  diplomatic_tightrope_artist: {
    id: 'diplomatic_tightrope_artist',
    label: 'Nghệ Sĩ Đi Dây Ngoại Giao',
    pixels: [
      '................',
      '.........KK.....',
      '........KWWK....',
      '..KK...KWWWK....',
      '.KWWK.KWWWWK....',
      '.KWWWKWWWWWWK...',
      '..KWWWWWWWWWWK..',
      '...KWWWWWWWWWWK.',
      '...KWWWWWWWWWKK.',
      '..KWWWWWWWWKK...',
      '..KWWWWWKKK.....',
      '...KWWKK..KLLK..',
      '...KWK...KLKK...',
      '..KKK...........',
      '................',
      '................',
    ],
  },

  // 8. Kỹ Trị Thắt Lưng Buộc Bụng — Tháp ngân khố & khóa bạc
  austerity_technocrat: {
    id: 'austerity_technocrat',
    label: 'Kỹ Trị Thắt Lưng Buộc Bụng',
    pixels: [
      '................',
      '.....KKKKKK.....',
      '....KSSSSSSK....',
      '...KSSKKKKSSK...',
      '...KSK....KSK...',
      '...KSK....KSK...',
      '..KKKKKKKKKKKK..',
      '..KDDDDDDDDDDK..',
      '..KDDSSKKSSDDK..',
      '..KDDSSKKSSDDK..',
      '..KDDDDKKDDDDK..',
      '..KDDDDKKDDDDK..',
      '..KDDDDDDDDDDK..',
      '..KKKKKKKKKKKK..',
      '................',
      '................',
    ],
  },

  // 9. Nhà Cải Cách Nhung Lụa — Ngọn đuốc tự do
  velvet_reformer: {
    id: 'velvet_reformer',
    label: 'Nhà Cải Cách Nhung Lụa',
    pixels: [
      '.......KK.......',
      '......KYYK......',
      '.....KYYYYK.....',
      '.....KOYOYK.....',
      '....KOOYYOOK....',
      '....KROYYORK....',
      '.....KRYYRK.....',
      '......KKKK......',
      '....KKKKKKKK....',
      '....KGGGGGGK....',
      '.....KGGGGK.....',
      '......KGGK......',
      '......KGGK......',
      '......KGGK......',
      '.....KGGGGK.....',
      '.....KKKKKK.....',
    ],
  },

  // 10. Kẻ Dân Túy Phá Sản — Đồng xu nứt vỡ & ngọn lửa đỏ
  bankrupt_populist: {
    id: 'bankrupt_populist',
    label: 'Kẻ Dân Túy Phá Sản',
    pixels: [
      '................',
      '.....KKKKKK.....',
      '...KKYYYYYYKK...',
      '..KYYKKKKYYYYK..',
      '..KYK.KRRKYYYK..',
      '.KYYK.KRRKYYYYK.',
      '.KYYYK.KKYYYYYK.',
      '.KYYYYK.KYYYYYK.',
      '.KYYYYYK.KYYYYK.',
      '..KYYYYK.KYYYK..',
      '..KYYKKK.KYYYK..',
      '...KKYYYYYYKK...',
      '.....KKKKKK.....',
      '................',
      '................',
      '................',
    ],
  },

  // 11. Kẻ Đào Mồ Thể Chế — Cột trụ gãy đổ
  institutional_gravedigger: {
    id: 'institutional_gravedigger',
    label: 'Kẻ Đào Mồ Thể Chế',
    pixels: [
      '................',
      '..KKKKKKKKKKKK..',
      '..KSSSSSSSSSSK..',
      '...KSDDDDDDSK...',
      '....KSDDDSK.....',
      '....KSDDSK......',
      '....KSDKK.......',
      '.....KK.........',
      '.......KK.......',
      '......KDDK......',
      '.....KSDDSK.....',
      '....KSDDDDSK....',
      '...KSDDDDDDSK...',
      '..KSSSSSSSSSSK..',
      '..KKKKKKKKKKKK..',
      '................',
    ],
  },

  // 12. Cái Bóng Của Tướng Lĩnh — Ngôi sao quân hàm & thanh kiếm
  shadow_of_generals: {
    id: 'shadow_of_generals',
    label: 'Cái Bóng Của Tướng Lĩnh',
    pixels: [
      '.............KK.',
      '............KSSK',
      '...........KSSK.',
      '..........KSSK..',
      '....KK...KSSK...',
      '...KRRK.KSSK....',
      '..KRRRRKSSK.....',
      '.KRRRRRRSK......',
      '..KKRRKKK.......',
      '...KSSKKRKK.....',
      '..KSSK..KRRK....',
      '.KGGK...........',
      'KGGK............',
      'KKK.............',
      '................',
      '................',
    ],
  },

  // 13. Nhà Lý Tưởng Bi Kịch — Hòm phiếu & ngọn nến
  tragic_idealist: {
    id: 'tragic_idealist',
    label: 'Nhà Lý Tưởng Bi Kịch',
    pixels: [
      '................',
      '.......KK.......',
      '......KYYK......',
      '......KWWK......',
      '.....KKKKKK.....',
      '....KWWWWWWK....',
      '...KKKKKKKKKK...',
      '..KSSSSSSSSSSK..',
      '..KSSKKKKKKSSK..',
      '..KSSDDDDDDSSK..',
      '..KSSDDDDDDSSK..',
      '..KSSDDDDDDSSK..',
      '..KSSSSSSSSSSK..',
      '..KKKKKKKKKKKK..',
      '................',
      '................',
    ],
  },

  // 14. Người Giữ Cửa Trì Trệ — Đồng hồ cát
  keeper_of_stagnation: {
    id: 'keeper_of_stagnation',
    label: 'Người Giữ Cửa Trì Trệ',
    pixels: [
      '................',
      '..KKKKKKKKKKKK..',
      '..KGGGGGGGGGGK..',
      '...KTTTTTTTTK...',
      '....KTHHHHTK....',
      '.....KTHHTK.....',
      '......KTTK......',
      '.......KK.......',
      '......KTTK......',
      '.....KTHHTK.....',
      '....KTHHHHTK....',
      '...KTHHHHHHTK...',
      '..KGGGGGGGGGGK..',
      '..KKKKKKKKKKKK..',
      '................',
      '................',
    ],
  },

  // Thành tựu 1: Lá chắn Silicon
  milestone_silicon: {
    id: 'milestone_silicon',
    label: 'Lá chắn Silicon',
    pixels: [
      '................',
      '....K.K..K.K....',
      '..KKKKKKKKKKKK..',
      '.KCCCCCCCCCCCCK.',
      'KKCIIIIIIIIIIICK',
      '.KCIWWWWWWWWICK.',
      'KKCIWCCCCCCWICK.',
      '.KCIWCYYYYCWICK.',
      'KKCIWCYYYYCWICK.',
      '.KCIWCCCCCCWICK.',
      'KKCIWWWWWWWWICK.',
      '.KCIIIIIIIIIIICK',
      '..KKKKKKKKKKKK..',
      '....K.K..K.K....',
      '................',
      '................',
    ],
  },

  // Thành tựu 2: Quỹ Tài sản Quốc gia
  milestone_swf: {
    id: 'milestone_swf',
    label: 'Quỹ Tài sản Quốc gia',
    pixels: [
      '................',
      '......KKKK......',
      '....KKYYYYKK....',
      '...KYYHHHHYYK...',
      '..KYYHYYYYHYYK..',
      '..KYHYGGGGYHYK..',
      '..KYHYGYYGYHYK..',
      '..KYHYGYYGYHYK..',
      '..KYHYGGGGYHYK..',
      '..KYYHYYYYHYYK..',
      '...KYYHHHHYYK...',
      '....KKYYYYKK....',
      '......KKKK......',
      '................',
      '................',
      '................',
    ],
  },

  // Thành tựu 3: Gia nhập Hội đồng Liên quốc gia
  milestone_un: {
    id: 'milestone_un',
    label: 'Gia nhập Hội đồng Liên quốc gia',
    pixels: [
      '................',
      '.....KKKKKK.....',
      '...KKCCCCCCKK...',
      '..KCWWWWWWWWCK..',
      '.KCWWCCCCCCWWCK.',
      '.KCWCCWWWWCCWCK.',
      '.KCWCWCCCCWCWCK.',
      '.KCWCWCWWCWCWCK.',
      '.KCWCWCCCCWCWCK.',
      '.KCWCCWWWWCCWCK.',
      '.KCWWCCCCCCWWCK.',
      '..KCWWWWWWWWCK..',
      '...KKCCCCCCKK...',
      '.....KKKKKK.....',
      '................',
      '................',
    ],
  },

  // Thành tựu 4: Phục quốc từ Lưu vong
  milestone_exile: {
    id: 'milestone_exile',
    label: 'Phục quốc từ Lưu vong',
    pixels: [
      '................',
      '..KK........KK..',
      '.KYYK......KYYK.',
      '.KYYYK....KYYYK.',
      '..KYYYK..KYYYK..',
      '...KYYKKKKYYK...',
      '....KYYYYYYK....',
      '.....KROORK.....',
      '....KROYYORK....',
      '....KROYYORK....',
      '.....KROORK.....',
      '....KYYKKYYK....',
      '...KYYK..KYYK...',
      '..KKK......KKK..',
      '................',
      '................',
    ],
  },

  // Thành tựu 5: Siêu Kỳ lân
  milestone_decacorn: {
    id: 'milestone_decacorn',
    label: 'Siêu Kỳ lân',
    pixels: [
      '................',
      '........KK......',
      '.......KYYK.....',
      '......KYYK......',
      '....KKPPPKK.....',
      '...KPPPPPPPK....',
      '..KPPWPPPPPPK...',
      '..KPPPPPPPPPPK..',
      '...KKPPPPPPPPK..',
      '.....KPPPPPPK...',
      '....KPPK..KPPK..',
      '....KPPK..KPPK..',
      '...KWWK....KWWK.',
      '...KKK......KKK.',
      '................',
      '................',
    ],
  },

  // Thành tựu 6: Cường quốc Năng lượng Xanh
  milestone_green: {
    id: 'milestone_green',
    label: 'Cường quốc Năng lượng Xanh',
    pixels: [
      '................',
      '.......KK.......',
      '......KWWK......',
      '......KWWK......',
      '..KK...KK...KK..',
      '.KWWK.KSSK.KWWK.',
      '..KWWKSSSSKWWK..',
      '...KKKKKKKKKK...',
      '.......KK.......',
      '.......KSK......',
      '.......KSK......',
      '.......KSK......',
      '......KSSSK.....',
      '..KKKKLLLLLKKKK.',
      '.KEEEEEEEEEEEEEK',
      '.KKKKKKKKKKKKKKK',
    ],
  },

  // Thành tựu 7: Bậc thầy Ngoại giao
  milestone_diplomacy: {
    id: 'milestone_diplomacy',
    label: 'Bậc thầy Ngoại giao',
    pixels: [
      '................',
      '................',
      '..KKKK....KKKK..',
      '.KBBBBK..KRRRRK.',
      '.KBBBBK..KRRRRK.',
      '..KBBBBKKRRRRK..',
      '...KBBBYYRRRK...',
      '....KBYYYYRK....',
      '....KYYYYYYK....',
      '...KYYKKKKYYK...',
      '..KYYK....KYYK..',
      '..KKK......KKK..',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  default: {
    id: 'default',
    label: 'Huy hiệu Quốc gia',
    pixels: [
      '................',
      '.......KK.......',
      '......KYYK......',
      '.....KYYYYK.....',
      '..KKKYYYYYYKKK..',
      '.KYYYYYYYYYYYYK.',
      '..KYYYYYYYYYYK..',
      '...KYYYYYYYYK...',
      '....KYYYYYYK....',
      '...KYYYYYYYYK...',
      '..KYYYYKKYYYYK..',
      '..KYYKK..KKYYK..',
      '..KKK......KKK..',
      '................',
      '................',
      '................',
    ],
  },
};

export function getBadgeById(id: string): PixelBadgeDefinition {
  if (Object.prototype.hasOwnProperty.call(PIXEL_BADGES, id)) {
    return PIXEL_BADGES[id as PixelBadgeId];
  }
  return PIXEL_BADGES.default;
}

function hexToGrayscale(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
  const clamped = Math.max(40, Math.min(220, lum));
  const c = clamped.toString(16).padStart(2, '0');
  return `#${c}${c}${c}`;
}

export function renderPixelBadgeToCanvas(
  ctx: CanvasRenderingContext2D,
  badge: PixelBadgeDefinition,
  scale = 1,
  grayscale = false,
): void {
  const size = 16 * scale;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  for (let y = 0; y < 16; y++) {
    const row = badge.pixels[y] ?? '';
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      if (!ch || ch === '.') continue;
      const color = BADGE_PALETTE[ch];
      if (!color) continue;
      ctx.fillStyle = grayscale ? hexToGrayscale(color) : color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
}
