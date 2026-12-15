import type { RecognitionLevel } from '@/types';

export type NationBloc = 'democratic' | 'authoritarian' | 'nonAligned';

export interface NationMeta {
  id: string;
  name: string;
  shortName: string;
  bloc: NationBloc;
  role: string;
  militaryStrength: number;
  isSuperpower: boolean;
  isNeighbor: boolean;
  initialRelation: number;
  initialTension: number;
  initialRecognition: RecognitionLevel;
  initialTradeOpen: boolean;
  initialEmbassy: boolean;
  description: string;
}

export const NATIONS: NationMeta[] = [
  {
    id: 'valeria',
    name: 'Liên bang Valeria',
    shortName: 'Valeria',
    bloc: 'democratic',
    role: 'Siêu cường Dân chủ & Tài chính Toàn cầu',
    militaryStrength: 95,
    isSuperpower: true,
    isNeighbor: false,
    initialRelation: 25,
    initialTension: 15,
    initialRecognition: 'deFacto',
    initialTradeOpen: true,
    initialEmbassy: true,
    description:
      'Siêu cường dẫn dắt Hệ thống Thanh toán Liên ngân hàng Toàn cầu (IBN) và chuẩn mực nhân quyền phương Tây; sẵn sàng áp đặt cấm vận mục tiêu hoặc hỗ trợ FDI quy mô lớn.',
  },
  {
    id: 'korsakov',
    name: 'Cộng hòa Đế quốc Korsakov',
    shortName: 'Korsakov',
    bloc: 'authoritarian',
    role: 'Siêu cường Lục quân & Năng lượng',
    militaryStrength: 92,
    isSuperpower: true,
    isNeighbor: true,
    initialRelation: 10,
    initialTension: 30,
    initialRecognition: 'deFacto',
    initialTradeOpen: true,
    initialEmbassy: true,
    description:
      'Láng giềng khổng lồ với quân đội hùng mạnh, không đặt điều kiện dân chủ khi cho vay vốn hoặc bán vũ khí, nhưng dễ gây sức ép chủ quyền.',
  },
  {
    id: 'ostria',
    name: 'Vương quốc Lập hiến Ostria',
    shortName: 'Ostria',
    bloc: 'democratic',
    role: 'Láng giềng Thương mại & Đối tác FTA',
    militaryStrength: 58,
    isSuperpower: false,
    isNeighbor: true,
    initialRelation: 45,
    initialTension: 10,
    initialRecognition: 'deJure',
    initialTradeOpen: true,
    initialEmbassy: true,
    description:
      'Quốc gia láng giềng giàu có với thể chế đại nghị ổn định, đối tác thương mại hàng đầu và nguồn cung đầu tư công nghiệp sạch.',
  },
  {
    id: 'maravia',
    name: 'Cộng hòa Maravia',
    shortName: 'Maravia',
    bloc: 'nonAligned',
    role: 'Láng giềng Bất ổn & Điểm nóng Biên giới',
    militaryStrength: 46,
    isSuperpower: false,
    isNeighbor: true,
    initialRelation: -10,
    initialTension: 48,
    initialRecognition: 'adHoc',
    initialTradeOpen: false,
    initialEmbassy: false,
    description:
      'Nước láng giềng thường xuyên xảy ra đảo chính và nội chiến cục bộ, là nguồn gốc của làn sóng người tị nạn và các nhóm phiến quân xuyên biên giới.',
  },
  {
    id: 'surya',
    name: 'Liên minh Hàng hải Surya',
    shortName: 'Surya',
    bloc: 'nonAligned',
    role: 'Cường quốc Biển & Tranh chấp EEZ',
    militaryStrength: 74,
    isSuperpower: false,
    isNeighbor: true,
    initialRelation: 5,
    initialTension: 38,
    initialRecognition: 'deFacto',
    initialTradeOpen: true,
    initialEmbassy: true,
    description:
      'Quốc gia hàng hải kiểm soát tuyến hàng hải chiến lược, thường xuyên có tàu khảo sát và giàn khoan áp sát ranh giới Vùng Đặc quyền Kinh tế (EEZ).',
  },
  {
    id: 'taldor',
    name: 'Cộng hòa Taldor',
    shortName: 'Taldor',
    bloc: 'nonAligned',
    role: 'Trung tâm Trung lập & Đa phương',
    militaryStrength: 40,
    isSuperpower: false,
    isNeighbor: false,
    initialRelation: 35,
    initialTension: 5,
    initialRecognition: 'deJure',
    initialTradeOpen: true,
    initialEmbassy: true,
    description:
      'Quốc gia trung lập đóng vai trò cầu nối ngoại giao và trọng tài thương mại, ủng hộ chiến lược đi dây cân bằng giữa các cường quốc.',
  },
];

export const NATION_MAP: Record<string, NationMeta> = Object.fromEntries(
  NATIONS.map((n) => [n.id, n]),
);
