import type { MinistryId, StatKey } from '@/types';

export interface MinistryMeta {
  id: MinistryId;
  name: string;
  shortName: string;
  coreStat: StatKey;
  baseQuarterlyCost: number;
  description: string;
  branch1Name: string;
  branch2Name: string;
  cutPenaltyNote: string;
  investBonusNote: string;
}

export const MINISTRIES: MinistryMeta[] = [
  {
    id: 'finance',
    name: 'Bộ Tài chính & Kinh tế',
    shortName: 'Tài chính',
    coreStat: 'treasury',
    baseQuarterlyCost: 4.0,
    description:
      'Quản lý ngân sách quốc gia, thu thuế, điều phối đầu tư công, doanh nghiệp nhà nước và thu hút vốn đầu tư nước ngoài (FDI).',
    branch1Name: 'Thị trường tự do & Hút vốn',
    branch2Name: 'Tự chủ & Kinh tế nhà nước',
    cutPenaltyNote: 'Giảm tăng trưởng GDP (-0.4%/Quý), giảm hiệu suất thu thuế và an toàn đầu tư.',
    investBonusNote: 'Kích thích tăng trưởng GDP (+0.3%/Quý) và tăng độ an toàn đầu tư.',
  },
  {
    id: 'interior',
    name: 'Bộ Nội vụ & An sinh xã hội',
    shortName: 'Nội vụ & An sinh',
    coreStat: 'population',
    baseQuarterlyCost: 6.5,
    description:
      'Điều phối hệ thống y tế, giáo dục, trợ cấp xã hội, quản lý cư trú/quốc tịch và vận hành bộ máy hành chính địa phương.',
    branch1Name: 'Nhà nước Phúc lợi & Mở rộng',
    branch2Name: 'Kiểm soát & Ưu tiên Bản địa',
    cutPenaltyNote: 'Khế ước xã hội lung lay, công dân bất mãn (-2.5/Quý) và dịch vụ công suy giảm.',
    investBonusNote: 'Tăng hài lòng Công dân (+1.5/Quý) và củng cố Ổn định xã hội.',
  },
  {
    id: 'defense',
    name: 'Bộ Quốc phòng & An ninh',
    shortName: 'Quốc phòng',
    coreStat: 'territory',
    baseQuarterlyCost: 6.0,
    description:
      'Bảo vệ toàn vẹn lãnh thổ đất liền, vùng biển EEZ, không phận quốc gia và duy trì năng lực sẵn sàng chiến đấu của quân đội.',
    branch1Name: 'Hiện đại hóa & Dân sự hóa',
    branch2Name: 'An ninh Nội địa & Chống đảo chính',
    cutPenaltyNote: 'Khí tài xuống cấp, suy giảm kiểm soát đất/biển/trời và giảm lòng trung thành quân đội.',
    investBonusNote: 'Củng cố chủ quyền đất/biển/trời (+1.0/Quý) và tăng sức mạnh chiến đấu.',
  },
  {
    id: 'justice',
    name: 'Bộ Tư pháp & Bảo hiến',
    shortName: 'Tư pháp',
    coreStat: 'ruleOfLaw',
    baseQuarterlyCost: 3.5,
    description:
      'Duy trì hệ thống tòa án, thi hành án, thanh tra công vụ, phòng chống tham nhũng và bảo đảm tính thượng tôn pháp luật.',
    branch1Name: 'Pháp quyền Độc lập',
    branch2Name: 'Tư pháp Công cụ (Lawfare)',
    cutPenaltyNote: 'Pháp quyền suy giảm (-2.0/Quý), tham nhũng gia tăng và rừng thủ tục phình to.',
    investBonusNote: 'Tăng Pháp quyền (+1.2/Quý), giảm tham nhũng và tăng hiệu suất hành chính.',
  },
  {
    id: 'foreign',
    name: 'Bộ Ngoại giao & Hội nhập',
    shortName: 'Ngoại giao',
    coreStat: 'diplomacy',
    baseQuarterlyCost: 3.5,
    description:
      'Vận hành mạng lưới đại sứ quán, đàm phán hiệp định thương mại tự do (FTA), vận động công nhận quốc tế và ứng phó cấm vận.',
    branch1Name: 'Hội nhập Đa phương & Ngoại giao Mềm',
    branch2Name: 'Ngoại giao Thực dụng & Đi dây',
    cutPenaltyNote: 'Đóng băng quan hệ đối ngoại, Vị thế Quốc tế tụt giảm (-1.8/Quý).',
    investBonusNote: 'Tăng Vị thế Quốc tế (+1.2/Quý) và cải thiện thiện cảm phe Quốc tế.',
  },
];

export const MINISTRY_MAP = Object.fromEntries(
  MINISTRIES.map((m) => [m.id, m]),
) as Record<MinistryId, MinistryMeta>;
