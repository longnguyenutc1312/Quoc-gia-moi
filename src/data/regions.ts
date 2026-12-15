import type { RegionState } from '@/types';

export interface RegionDefinition {
  id: string;
  name: string;
  role: string;
  hasIdentity: boolean;
  baseControl: number;
  baseDiscontent: number;
  basePopulation: number; // nghìn người
  svgPath: string;
  labelPos: [number, number];
}

export const REGIONS: RegionDefinition[] = [
  {
    id: 'northMountain',
    name: 'Miền núi Bắc Sơn',
    role: 'Vùng biên giới bản sắc địa phương',
    hasIdentity: true,
    baseControl: 76,
    baseDiscontent: 28,
    basePopulation: 1850,
    svgPath: 'M 42,24 L 152,18 L 178,66 L 122,88 L 48,74 Z',
    labelPos: [108, 54],
  },
  {
    id: 'capitalRegion',
    name: 'Vùng Thủ đô',
    role: 'Trung tâm hành chính, tài chính và nghị trường',
    hasIdentity: false,
    baseControl: 94,
    baseDiscontent: 14,
    basePopulation: 4200,
    svgPath: 'M 122,88 L 178,66 L 218,96 L 194,142 L 130,136 Z',
    labelPos: [168, 108],
  },
  {
    id: 'westHighland',
    name: 'Cao nguyên Tây Lĩnh',
    role: 'Vùng cao nguyên đa sắc tộc có bản sắc riêng',
    hasIdentity: true,
    baseControl: 72,
    baseDiscontent: 32,
    basePopulation: 2100,
    svgPath: 'M 32,74 L 122,88 L 130,136 L 106,184 L 36,166 Z',
    labelPos: [82, 130],
  },
  {
    id: 'goldValley',
    name: 'Thung lũng Kim Khê',
    role: 'Vùng công nghiệp nặng & khoáng sản chiến lược',
    hasIdentity: false,
    baseControl: 84,
    baseDiscontent: 20,
    basePopulation: 2650,
    svgPath: 'M 178,66 L 252,58 L 266,124 L 218,144 L 194,142 L 218,96 Z',
    labelPos: [228, 102],
  },
  {
    id: 'eastCoast',
    name: 'Duyên hải Đông Hải',
    role: 'Cụm cảng biển quốc tế & kinh tế hàng hải',
    hasIdentity: false,
    baseControl: 86,
    baseDiscontent: 18,
    basePopulation: 3400,
    svgPath: 'M 218,144 L 266,124 L 284,186 L 236,226 L 192,196 Z',
    labelPos: [238, 178],
  },
  {
    id: 'southDelta',
    name: 'Đồng bằng Phương Nam',
    role: 'Vựa nông nghiệp & công nghiệp chế biến đông dân',
    hasIdentity: false,
    baseControl: 85,
    baseDiscontent: 19,
    basePopulation: 4900,
    svgPath: 'M 106,184 L 130,136 L 194,142 L 218,144 L 192,196 L 154,234 L 92,222 Z',
    labelPos: [152, 188],
  },
];

export const EEZ_SVG_PATH =
  'M 252,58 L 338,44 L 354,238 L 236,226 L 284,186 L 266,124 Z';

export interface RegionNameOverride {
  name: string;
  shortName?: string;
  description?: string;
}

export function createInitialRegions(
  stateStructure: 'unitary' | 'devolved' | 'federal' | 'asymmetricFederal' | 'confederation',
  generatedNames?: Record<string, RegionNameOverride>,
): Record<string, RegionState> {
  const result: Record<string, RegionState> = {};
  for (const def of REGIONS) {
    let autonomy: RegionState['autonomy'] = 'none';
    if (stateStructure === 'federal' || stateStructure === 'confederation') {
      autonomy = 'autonomous';
    } else if (stateStructure === 'devolved') {
      autonomy = def.hasIdentity ? 'devolved' : 'none';
    } else if (stateStructure === 'asymmetricFederal') {
      autonomy = def.hasIdentity ? 'autonomous' : 'devolved';
    }

    const override = generatedNames?.[def.id];
    result[def.id] = {
      id: def.id,
      name: override?.name ?? def.name,
      shortName: override?.shortName,
      description: override?.description ?? def.role,
      hasIdentity: def.hasIdentity,
      control: def.baseControl,
      discontent: def.baseDiscontent,
      autonomy,
      taxShare: autonomy === 'autonomous' ? 0.45 : autonomy === 'devolved' ? 0.25 : 0.1,
      population: def.basePopulation,
      insurgency: 0,
    };
  }
  return result;
}
