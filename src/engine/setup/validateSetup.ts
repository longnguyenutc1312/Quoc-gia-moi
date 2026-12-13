import type {
  ElectoralSystemId,
  GameModeId,
  NationSetup,
  RegimeId,
  ReviewModelId,
  StateStructureId,
  VictoryGoalId,
} from '@/types';
import { REGIME_MAP } from '@/data/institutions/regimes';

export interface SetupIssue {
  code: string;
  field: keyof NationSetup | 'general';
  message: string;
}

export interface SetupValidationResult {
  valid: boolean;
  errors: SetupIssue[];
  warnings: SetupIssue[];
}

export interface OptionCompatibility {
  disabled: boolean;
  reason?: string;
}

export interface CompatibilityMap {
  stateStructures: Record<StateStructureId, OptionCompatibility>;
  regimes: Record<RegimeId, OptionCompatibility>;
  electoralSystems: Record<ElectoralSystemId, OptionCompatibility>;
  constitutionalReviews: Record<ReviewModelId, OptionCompatibility>;
  victoryGoals: Record<VictoryGoalId, OptionCompatibility>;
}

export function isAuthoritarianRegime(regime: RegimeId): boolean {
  return REGIME_MAP[regime].isAuthoritarian;
}

export function validateSetup(setup: NationSetup): SetupValidationResult {
  const errors: SetupIssue[] = [];
  const warnings: SetupIssue[] = [];
  const authoritarian = isAuthoritarianRegime(setup.regime);

  if (!setup.name.trim()) {
    errors.push({
      code: 'EMPTY_NAME',
      field: 'name',
      message: 'Quốc hiệu không được để trống.',
    });
  }

  if (!setup.capital.trim()) {
    errors.push({
      code: 'EMPTY_CAPITAL',
      field: 'capital',
      message: 'Tên Thủ đô không được để trống.',
    });
  }

  // 1. Chính thể chuyên chế <-> Bầu cử & Bảo hiến
  if (authoritarian && setup.electoralSystem !== 'none') {
    errors.push({
      code: 'AUTHORITARIAN_WITH_FREE_ELECTION',
      field: 'electoralSystem',
      message:
        'Chính thể chuyên chế/tập quyền không thể vận hành cùng hệ thống bầu cử đa đảng cạnh tranh; bắt buộc chọn "Không bầu cử cạnh tranh".',
    });
  }

  if (!authoritarian && setup.electoralSystem === 'none') {
    errors.push({
      code: 'DEMOCRACY_WITHOUT_ELECTION',
      field: 'electoralSystem',
      message:
        'Chính thể dân chủ hoặc chế độ Hội đồng bắt buộc phải có một hệ thống bầu cử.',
    });
  }

  if (
    authoritarian &&
    (setup.constitutionalReview === 'independentCourt' ||
      setup.constitutionalReview === 'parliamentarySovereignty')
  ) {
    errors.push({
      code: 'AUTHORITARIAN_INDEPENDENT_COURT',
      field: 'constitutionalReview',
      message:
        'Chính thể chuyên chế không tương thích với Tòa án Hiến pháp độc lập hoặc Chủ quyền Nghị viện.',
    });
  }

  // 2. Đại cử tri đoàn chỉ dành cho Tổng thống / Bán tổng thống
  if (
    setup.electoralSystem === 'electoralCollege' &&
    setup.regime !== 'presidential' &&
    setup.regime !== 'semiPresidential'
  ) {
    errors.push({
      code: 'ELECTORAL_COLLEGE_REGIME_MISMATCH',
      field: 'electoralSystem',
      message:
        'Hệ thống Đại cử tri đoàn chỉ khả dụng với Cộng hòa Tổng thống hoặc Cộng hòa Bán tổng thống.',
    });
  }

  // 3. Liên minh Quốc gia không đi kèm Quân chủ chuyên chế / Độc đảng / Quân sự
  if (
    setup.stateStructure === 'confederation' &&
    (setup.regime === 'absoluteMonarchy' ||
      setup.regime === 'oneParty' ||
      setup.regime === 'militaryJunta')
  ) {
    errors.push({
      code: 'CONFEDERATION_AUTOCRACY_CONFLICT',
      field: 'regime',
      message:
        'Liên minh Quốc gia phân tán chủ quyền không thể kết hợp với Quân chủ chuyên chế, Độc đảng hoặc Chính quyền quân sự.',
    });
  }

  // 4. Chế độ chơi & Mục tiêu thắng
  if (setup.victoryGoal === 'survival' && setup.gameMode !== 'newborn') {
    errors.push({
      code: 'SURVIVAL_REQUIRES_NEWBORN',
      field: 'victoryGoal',
      message:
        'Mục tiêu "Sinh tồn & Công nhận" chỉ khả dụng trong chế độ Quốc gia Mới nổi (Newborn State).',
    });
  }

  if (setup.gameMode === 'newborn' && !setup.scenario) {
    errors.push({
      code: 'NEWBORN_MISSING_SCENARIO',
      field: 'scenario',
      message: 'Chế độ Quốc gia Mới nổi bắt buộc phải chọn một kịch bản khởi đầu.',
    });
  }

  if (setup.gameMode === 'standard' && setup.scenario !== null) {
    errors.push({
      code: 'STANDARD_HAS_SCENARIO',
      field: 'scenario',
      message: 'Chế độ Tiêu chuẩn không sử dụng kịch bản Quốc gia Mới nổi.',
    });
  }

  // Cảnh báo mềm (hợp lệ nhưng đầy rủi ro thể chế)
  if (
    setup.stateStructure === 'federal' &&
    setup.constitutionalReview === 'parliamentarySovereignty'
  ) {
    warnings.push({
      code: 'FEDERAL_WITHOUT_COURT',
      field: 'constitutionalReview',
      message:
        'Nhà nước Liên bang nhưng chọn Chủ quyền Nghị viện sẽ thiếu trọng tài hiến định phân xử tranh chấp giữa Liên bang và các Bang.',
    });
  }

  if (setup.regime === 'theocracy' && setup.legalSystem === 'commonLaw') {
    warnings.push({
      code: 'THEOCRACY_COMMON_LAW',
      field: 'legalSystem',
      message:
        'Chính thể Thần quyền kết hợp Thông luật thường gây xung đột giữa án lệ thế tục và giáo luật.',
    });
  }

  if (authoritarian && setup.constitutionalReview === 'constitutionalCouncil') {
    warnings.push({
      code: 'AUTHORITARIAN_COUNCIL',
      field: 'constitutionalReview',
      message:
        'Hội đồng Bảo hiến tiền kiểm trong chế độ tập quyền có thể làm chậm tiến độ ban hành sắc lệnh.',
    });
  }

  if (setup.gameMode === 'newborn' && setup.stateStructure === 'confederation') {
    warnings.push({
      code: 'NEWBORN_CONFEDERATION',
      field: 'stateStructure',
      message:
        'Quốc gia Mới nổi theo mô hình Liên minh rất khó đạt đủ ngưỡng "chính phủ hiệu quả" của Công ước Montevideo 1933.',
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function getCompatibilityMap(setup: NationSetup): CompatibilityMap {
  const authoritarian = isAuthoritarianRegime(setup.regime);

  const stateStructures: Record<StateStructureId, OptionCompatibility> = {
    unitary: { disabled: false },
    devolved: { disabled: false },
    federal: { disabled: false },
    asymmetricFederal: { disabled: false },
    confederation:
      setup.regime === 'absoluteMonarchy' ||
      setup.regime === 'oneParty' ||
      setup.regime === 'militaryJunta'
        ? {
            disabled: true,
            reason: 'Không tương thích với Quân chủ chuyên chế, Độc đảng hoặc Quân sự.',
          }
        : { disabled: false },
  };

  const regimes: Record<RegimeId, OptionCompatibility> = {
    presidential: { disabled: false },
    parliamentary: { disabled: false },
    constitutionalMonarchy: { disabled: false },
    semiPresidential: { disabled: false },
    directorial: { disabled: false },
    theocracy: { disabled: false },
    absoluteMonarchy:
      setup.stateStructure === 'confederation'
        ? { disabled: true, reason: 'Không tương thích với cấu trúc Liên minh Quốc gia.' }
        : { disabled: false },
    oneParty:
      setup.stateStructure === 'confederation'
        ? { disabled: true, reason: 'Không tương thích với cấu trúc Liên minh Quốc gia.' }
        : { disabled: false },
    militaryJunta:
      setup.stateStructure === 'confederation'
        ? { disabled: true, reason: 'Không tương thích với cấu trúc Liên minh Quốc gia.' }
        : { disabled: false },
  };

  const electoralSystems: Record<ElectoralSystemId, OptionCompatibility> = {
    fptp: authoritarian
      ? { disabled: true, reason: 'Chính thể chuyên chế không tổ chức bầu cử cạnh tranh.' }
      : { disabled: false },
    pr: authoritarian
      ? { disabled: true, reason: 'Chính thể chuyên chế không tổ chức bầu cử cạnh tranh.' }
      : { disabled: false },
    twoRound: authoritarian
      ? { disabled: true, reason: 'Chính thể chuyên chế không tổ chức bầu cử cạnh tranh.' }
      : { disabled: false },
    rcv: authoritarian
      ? { disabled: true, reason: 'Chính thể chuyên chế không tổ chức bầu cử cạnh tranh.' }
      : { disabled: false },
    mmp: authoritarian
      ? { disabled: true, reason: 'Chính thể chuyên chế không tổ chức bầu cử cạnh tranh.' }
      : { disabled: false },
    electoralCollege: authoritarian
      ? { disabled: true, reason: 'Chính thể chuyên chế không tổ chức bầu cử cạnh tranh.' }
      : setup.regime !== 'presidential' && setup.regime !== 'semiPresidential'
        ? {
            disabled: true,
            reason: 'Chỉ áp dụng cho Cộng hòa Tổng thống hoặc Bán tổng thống.',
          }
        : { disabled: false },
    none: !authoritarian
      ? { disabled: true, reason: 'Chính thể dân chủ bắt buộc phải có hệ thống bầu cử.' }
      : { disabled: false },
  };

  const constitutionalReviews: Record<ReviewModelId, OptionCompatibility> = {
    independentCourt: authoritarian
      ? {
          disabled: true,
          reason: 'Chính thể chuyên chế không cho phép Tòa án Hiến pháp độc lập.',
        }
      : { disabled: false },
    constitutionalCouncil: { disabled: false },
    parliamentarySovereignty: authoritarian
      ? {
          disabled: true,
          reason: 'Chính thể chuyên chế không áp dụng Chủ quyền Nghị viện.',
        }
      : { disabled: false },
    dependentCourt: { disabled: false },
  };

  const victoryGoals: Record<VictoryGoalId, OptionCompatibility> = {
    greatReformer: { disabled: false },
    hegemon: { disabled: false },
    survival:
      setup.gameMode !== 'newborn'
        ? { disabled: true, reason: 'Chỉ khả dụng trong chế độ Quốc gia Mới nổi.' }
        : { disabled: false },
  };

  return {
    stateStructures,
    regimes,
    electoralSystems,
    constitutionalReviews,
    victoryGoals,
  };
}

/**
 * Tự động điều chỉnh các lựa chọn phụ thuộc khi người chơi thay đổi trụ cột chính,
 * đảm bảo không bị kẹt ở tổ hợp mâu thuẫn trên UI.
 */
export function reconcileSetup(prev: NationSetup, patch: Partial<NationSetup>): NationSetup {
  const next: NationSetup = { ...prev, ...patch };

  // Nếu đổi sang cấu trúc Liên minh mà đang chọn chính thể chuyên chế cấm
  if (
    next.stateStructure === 'confederation' &&
    (next.regime === 'absoluteMonarchy' ||
      next.regime === 'oneParty' ||
      next.regime === 'militaryJunta')
  ) {
    next.regime = 'directorial';
  }

  const authoritarian = isAuthoritarianRegime(next.regime);

  if (authoritarian) {
    next.electoralSystem = 'none';
    if (
      next.constitutionalReview === 'independentCourt' ||
      next.constitutionalReview === 'parliamentarySovereignty'
    ) {
      next.constitutionalReview = 'dependentCourt';
    }
  } else {
    if (next.electoralSystem === 'none') {
      next.electoralSystem = 'fptp';
    }
    if (
      next.electoralSystem === 'electoralCollege' &&
      next.regime !== 'presidential' &&
      next.regime !== 'semiPresidential'
    ) {
      next.electoralSystem = 'fptp';
    }
  }

  if (patch.gameMode !== undefined) {
    const mode: GameModeId = patch.gameMode;
    if (mode === 'newborn') {
      next.scenario = next.scenario ?? 'velvetDivorce';
      next.victoryGoal = 'survival';
    } else {
      next.scenario = null;
      if (next.victoryGoal === 'survival') {
        next.victoryGoal = 'greatReformer';
      }
    }
  } else {
    if (next.gameMode === 'newborn' && !next.scenario) {
      next.scenario = 'velvetDivorce';
    }
    if (next.gameMode === 'standard' && next.victoryGoal === 'survival') {
      next.victoryGoal = 'greatReformer';
    }
  }

  return next;
}
