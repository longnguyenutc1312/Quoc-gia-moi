import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, Zap } from 'lucide-react';
import type { FlagConfig, NationPreset, NationSetup } from '@/types';
import type { DoctrineGroup } from '@/data/foreignDoctrines';
import {
  ASYMMETRIC_SCENARIOS,
  CONSTITUTIONAL_REVIEWS,
  ELECTORAL_SYSTEMS,
  GAME_MODES,
  LEGAL_SYSTEMS,
  NATION_PRESETS,
  NEWBORN_SCENARIOS,
  NATIONS,
  STATE_STRUCTURES,
  VICTORY_GOALS,
  FOREIGN_DOCTRINES,
  VISIBLE_REGIMES,
} from '@/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getCompatibilityMap, reconcileSetup, validateSetup } from '@/engine/setup/validateSetup';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { playStampSound } from '@/lib/sound';
import { resolveThemeFromSetup } from '@/theme/themes';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FlagPicker } from './FlagPicker';
import { OptionCard } from './OptionCard';
import { ConstitutionSummary } from './ConstitutionSummary';

const STEPS = [
  'Quốc hiệu & Quốc kỳ',
  'Cấu trúc nhà nước',
  'Hình thức chính thể',
  'Hệ thống bầu cử',
  'Bảo hiến & Pháp luật',
  'Chế độ & Mục tiêu',
  'Dự thảo Hiến pháp',
];

function createDefaultSetup(): NationSetup {
  return {
    ...NATION_PRESETS[0].setup,
    startingDoctrine: 'bamboo',
    seed: Math.floor(Date.now() % 1000000),
    randomizeWorld: true,
  };
}

interface SetupWizardProps {
  onPreviewThemeChange?: (setup: NationSetup) => void;
  initialPresetTab?: 'standard' | 'asymmetric';
  initialStep?: number;
}

const DOCTRINE_GROUPS: DoctrineGroup[] = [
  'Cân bằng & Trung lập',
  'Thực dụng & Chuẩn mực',
  'Cưỡng ép & Quyền lực Siêu cường',
];

export function SetupWizard({ onPreviewThemeChange, initialPresetTab = 'standard', initialStep = 0 }: SetupWizardProps) {
  const [step, setStep] = useState(initialStep);
  const [presetTab, setPresetTab] = useState<'standard' | 'asymmetric'>(initialPresetTab);
  const [setup, setSetup] = useState<NationSetup>(createDefaultSetup);

  const startNewGame = useGameStore((s) => s.startNewGame);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const soundEnabled = useUiStore((s) => s.soundEnabled);

  const compat = useMemo(() => getCompatibilityMap(setup), [setup]);
  const validation = useMemo(() => validateSetup(setup), [setup]);

  const updateSetup = (patch: Partial<NationSetup>) => {
    setSetup((prev) => {
      const next = reconcileSetup(prev, patch);
      onPreviewThemeChange?.(next);
      return next;
    });
  };

  const applyPreset = (preset: NationPreset, launchImmediately: boolean) => {
    const next: NationSetup = {
      ...preset.setup,
      seed: Math.floor(Date.now() % 1000000),
    };
    setSetup(next);
    onPreviewThemeChange?.(next);
    if (launchImmediately) {
      enactConstitution(next);
    } else {
      setStep(6);
    }
  };

  const enactConstitution = (targetSetup: NationSetup = setup) => {
    const check = validateSetup(targetSetup);
    if (!check.valid) return;
    playStampSound(soundEnabled);
    triggerStamp('ĐÃ PHÊ DUYỆT', 'red', 900);
    window.setTimeout(() => {
      startNewGame(targetSetup);
    }, 520);
  };

  const themePreview = resolveThemeFromSetup(setup);

  const RANDOM_FLAG_PALETTE = [
    '#1e3a5f',
    '#991b1b',
    '#0f766e',
    '#1d4ed8',
    '#18181b',
    '#f8fafc',
    '#fbbf24',
    '#c8a24b',
    '#15803d',
    '#7c2d12',
    '#be185d',
    '#4338ca',
  ];

  const handleRandomize = () => {
    const nation = NATIONS[Math.floor(Math.random() * NATIONS.length)];
    const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    updateSetup({
      name: nation.name,
      capital: nation.shortName,
      flag: {
        layout: pick([
          'horizontal',
          'vertical',
          'canton',
          'diagonal',
        ] as const) as FlagConfig['layout'],
        colors: [
          pick(RANDOM_FLAG_PALETTE),
          pick(RANDOM_FLAG_PALETTE),
          pick(RANDOM_FLAG_PALETTE),
        ] as [string, string, string],
        emblem: pick([
          'star',
          'sun',
          'lotus',
          'eagle',
          'none',
        ] as const) as FlagConfig['emblem'],
      },
    });
    playStampSound(soundEnabled);
    triggerStamp('QUỐC KỲ NGẪU NHIÊN', 'blue', 700);
  };

  const regenerateMap = () => {
    updateSetup({ seed: Math.floor(Math.random() * 0x7fffffff) || 1 });
  };

  const worldPreviewSeed = setup.seed + 999;
  const worldPreview = {
    gdp: 850 + Math.round(((worldPreviewSeed * 1103515245 + 12345) >>> 0) / 0xffffffff * 400),
    treasury: 110 + Math.round(((worldPreviewSeed * 1664525 + 1013904223) >>> 0) / 0xffffffff * 75),
  };

  return (
    <div className="min-h-screen bg-background px-4 py-6">
        <div className="mx-auto max-w-5xl space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Button variant="ghost" size="sm" onClick={returnToTitle} className="gap-1.5 -ml-2">
              <ArrowLeft className="h-4 w-4" />
              Về trang chủ
            </Button>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
              Hội nghị Lập hiến Quốc gia
            </h1>
          </div>
          <Badge variant="outline" className="text-xs">
            Tông giao diện dự kiến:{' '}
            {themePreview === 'ruleOfLaw'
              ? 'Pháp quyền'
              : themePreview === 'martial'
                ? 'Thiết quân luật'
                : 'Trung tính'}
          </Badge>
        </div>

        {/* 4 Kịch bản mẫu (Presets) */}
        <Card className="border-dossier-border bg-dossier/70">
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Kịch bản mẫu có sẵn (Chọn nhanh)
              </div>
              <span className="text-[11px] text-muted-foreground">
                Hoặc tự thiết kế từng bước bên dưới
              </span>
            </div>
            <Tabs value={presetTab} onValueChange={(value) => setPresetTab(value as 'standard' | 'asymmetric')} className="w-full mb-2">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger
                  value="standard"
                  onClick={() => setPresetTab('standard')}
                  className="text-[11px] px-2 py-1.5"
                >
                  Kịch bản Chuẩn (4)
                </TabsTrigger>
                <TabsTrigger
                  value="asymmetric"
                  onClick={() => setPresetTab('asymmetric')}
                  className="text-[11px] px-2 py-1.5"
                >
                  Thử thách Bất đối xứng (4)
                </TabsTrigger>
              </TabsList>
            <TabsContent value="standard" className="mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {NATION_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    className="rounded-md border bg-card p-3 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <Badge
                        variant="secondary"
                        className="text-[10px] shrink-0 mb-1 block"
                      >
                        {preset.difficultyLabel}
                      </Badge>
                      <span className="font-serif text-xs font-bold leading-snug block mb-0.5">
                        {preset.name}
                      </span>
                      <div className="text-[11px] text-primary mt-0">{preset.tagline}</div>
                      <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                        {preset.description}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 h-7 text-[11px]"
                        onClick={() => applyPreset(preset, false)}
                      >
                        Tùy chỉnh
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 h-7 text-[11px] gap-1"
                        onClick={() => applyPreset(preset, true)}
                      >
                        <Zap className="h-3 w-3" />
                        Vào ngay
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="asymmetric" className="mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {ASYMMETRIC_SCENARIOS.map((sc) => {
                  const preset: NationPreset = {
                    id: sc.id,
                    name: sc.name,
                    tagline: sc.tagline,
                    difficultyLabel: sc.difficultyLabel,
                    description: sc.description,
                    setup: {
                      name: sc.name,
                      capital: 'Thủ đô tạm thời',
                      flag: {
                        layout: 'horizontal',
                        colors: ['#1e3a5f', '#f8fafc', '#c8a24b'],
                        emblem: 'star',
                      },
                      stateStructure: 'unitary',
                      regime: 'presidential',
                      electoralSystem: 'fptp',
                      constitutionalReview: 'dependentCourt',
                      legalSystem: 'civilLaw',
                      gameMode: 'standard',
                      scenario: null,
                      victoryGoal: 'survival',
                      asymmetricScenario: sc.id as unknown as import('@/types').AsymmetricScenarioId,
                      multipolarEnabled: sc.id === 'bufferState',
                    },
                  };
                  return (
                    <div
                      key={sc.id}
                      className="rounded-md border bg-card p-3 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <Badge
                          variant="secondary"
                          className="text-[10px] shrink-0 mb-1 block"
                        >
                          {sc.difficultyLabel}
                        </Badge>
                        <span className="font-serif text-xs font-bold leading-snug block mb-0.5">
                          {sc.name}
                        </span>
                        <div className="text-[11px] text-primary mt-0">{sc.tagline}</div>
                        <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                          {sc.description}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 h-7 text-[11px]"
                          onClick={() => applyPreset(preset, false)}
                        >
                          Tùy chỉnh
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1 h-7 text-[11px] gap-1"
                          onClick={() => applyPreset(preset, true)}
                        >
                          <Zap className="h-3 w-3" />
                          Vào ngay
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Thanh các bước */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={cn(
                'rounded-md border px-2.5 py-2 text-left text-[11px] transition-colors',
                step === idx
                  ? 'border-primary bg-primary text-primary-foreground font-semibold'
                  : idx < step
                    ? 'border-primary/40 bg-card text-foreground'
                    : 'bg-muted/50 text-muted-foreground hover:bg-card',
              )}
            >
              <div className="opacity-75">Bước {idx + 1}</div>
              <div className="truncate">{label}</div>
            </button>
          ))}
        </div>

        {/* Nội dung từng bước */}
        <div className="space-y-4">
          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-md border bg-card p-4">
                <div className="space-y-1.5">
                  <label htmlFor="nation-name" className="text-xs font-semibold">
                    Quốc hiệu
                  </label>
                  <input
                    id="nation-name"
                    type="text"
                    value={setup.name}
                    onChange={(e) => updateSetup({ name: e.target.value })}
                    placeholder="Ví dụ: Liên bang Tân Hải"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="nation-capital" className="text-xs font-semibold">
                    Thủ đô
                  </label>
                  <input
                    id="nation-capital"
                    type="text"
                    value={setup.capital}
                    onChange={(e) => updateSetup({ capital: e.target.value })}
                    placeholder="Ví dụ: Khải Minh"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <label className="inline-flex items-center gap-2 rounded-md border bg-card px-2.5 py-1.5 text-[11px]">
                  <input type="checkbox" checked={setup.randomizeWorld !== false} onChange={(event) => updateSetup({ randomizeWorld: event.target.checked })} />
                  Thế giới &amp; Kinh tế ngẫu nhiên theo Seed
                </label>
                <span className="text-[10px] text-muted-foreground">Xem trước: GDP ~{worldPreview.gdp} tỷ • Ngân khố ~{worldPreview.treasury} tỷ</span>
                <Button type="button" size="sm" variant="outline" onClick={regenerateMap}>
                  Đổi bản đồ (seed {setup.seed})
                </Button>
              </div>
              <FlagPicker
                value={setup.flag}
                onChange={(flag) => updateSetup({ flag })}
                onRandomize={handleRandomize}
              />
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {STATE_STRUCTURES.map((item) => (
                <OptionCard
                  key={item.id}
                  title={item.name}
                  tagline={item.tagline}
                  description={item.description}
                  examples={item.examples}
                  buffs={item.buffs}
                  debuffs={item.debuffs}
                  selected={setup.stateStructure === item.id}
                  disabled={compat.stateStructures[item.id].disabled}
                  disabledReason={compat.stateStructures[item.id].reason}
                  onSelect={() => updateSetup({ stateStructure: item.id })}
                />
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {VISIBLE_REGIMES.map((item) => (
                  <OptionCard
                    key={item.id}
                    title={item.name}
                    tagline={item.tagline}
                    description={item.description}
                    examples={item.examples}
                    buffs={item.buffs}
                    debuffs={item.debuffs}
                    selected={setup.regime === item.id}
                    disabled={compat.regimes[item.id].disabled}
                    disabledReason={compat.regimes[item.id].reason}
                    onSelect={() => updateSetup({ regime: item.id })}
                  />
                ))}
              </div>

              <div className="rounded-lg border border-dossier-border bg-dossier/40 p-4 space-y-4">
                <div>
                  <h3 className="font-serif text-base font-bold text-foreground">
                    Đường lối Đối ngoại Khởi đầu
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Định hình cách quốc gia ứng xử với các cường quốc, đàm phán hiệp ước và ứng phó biến động thế giới.
                  </p>
                </div>

                <div className="space-y-4">
                  {DOCTRINE_GROUPS.map((groupName) => {
                    const doctrines = FOREIGN_DOCTRINES.filter((d) => d.group === groupName);
                    return (
                      <div key={groupName} className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                          {groupName}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {doctrines.map((doctrine) => {
                            const isSelected = (setup.startingDoctrine ?? 'bamboo') === doctrine.id;
                            return (
                              <button
                                key={doctrine.id}
                                type="button"
                                onClick={() => updateSetup({ startingDoctrine: doctrine.id })}
                                className={cn(
                                  'w-full text-left rounded-lg border p-4 transition-all flex flex-col gap-2.5',
                                  isSelected
                                    ? 'border-2 border-primary bg-primary/5 shadow-sm'
                                    : 'border-border bg-card hover:border-primary/50',
                                )}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="space-y-1">
                                    <div className="font-serif text-base font-bold text-foreground leading-snug">
                                      {doctrine.name}
                                    </div>
                                    <Badge variant="secondary" className="text-[10px]">
                                      {doctrine.group}
                                    </Badge>
                                  </div>
                                  {isSelected && (
                                    <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                                  )}
                                </div>

                                <p className="text-xs leading-relaxed text-foreground/90">
                                  {doctrine.philosophy}
                                </p>

                                <div className="space-y-1 text-[11px]">
                                  <div className="text-emerald-700 dark:text-emerald-300">
                                    + {doctrine.advantages}
                                  </div>
                                  <div className="text-rose-700 dark:text-rose-300">
                                    - {doctrine.constraints}
                                  </div>
                                </div>

                                <div className="text-[11px] text-muted-foreground border-t pt-2 mt-auto">
                                  <span className="font-semibold text-foreground/80">Kỹ năng đặc thù:</span>{' '}
                                  {doctrine.skill}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ELECTORAL_SYSTEMS.map((item) => (
                <OptionCard
                  key={item.id}
                  title={item.name}
                  tagline={item.tagline}
                  description={item.description}
                  examples={item.examples}
                  buffs={item.buffs}
                  debuffs={item.debuffs}
                  selected={setup.electoralSystem === item.id}
                  disabled={compat.electoralSystems[item.id].disabled}
                  disabledReason={compat.electoralSystems[item.id].reason}
                  onSelect={() => updateSetup({ electoralSystem: item.id })}
                />
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif text-base font-bold mb-2.5">1. Cơ chế Bảo hiến</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {CONSTITUTIONAL_REVIEWS.map((item) => (
                    <OptionCard
                      key={item.id}
                      title={item.name}
                      tagline={item.tagline}
                      description={item.description}
                      examples={item.examples}
                      buffs={item.buffs}
                      debuffs={item.debuffs}
                      selected={setup.constitutionalReview === item.id}
                      disabled={compat.constitutionalReviews[item.id].disabled}
                      disabledReason={compat.constitutionalReviews[item.id].reason}
                      onSelect={() => updateSetup({ constitutionalReview: item.id })}
                    />
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-serif text-base font-bold mb-2.5">2. Hệ thống Pháp luật</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {LEGAL_SYSTEMS.map((item) => (
                    <OptionCard
                      key={item.id}
                      title={item.name}
                      tagline={item.tagline}
                      description={item.description}
                      examples={item.examples}
                      buffs={item.buffs}
                      debuffs={item.debuffs}
                      selected={setup.legalSystem === item.id}
                      onSelect={() => updateSetup({ legalSystem: item.id })}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif text-base font-bold mb-2.5">1. Chế độ chơi</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {GAME_MODES.map((mode) => (
                    <OptionCard
                      key={mode.id}
                      title={mode.name}
                      tagline={mode.tagline}
                      description={mode.description}
                      selected={setup.gameMode === mode.id}
                      onSelect={() => updateSetup({ gameMode: mode.id })}
                    />
                  ))}
                </div>
              </div>

              {setup.gameMode === 'newborn' && (
                <div>
                  <h3 className="font-serif text-base font-bold mb-2.5">
                    2. Kịch bản Quốc gia Mới nổi
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {NEWBORN_SCENARIOS.map((sc) => (
                      <OptionCard
                        key={sc.id}
                        title={sc.name}
                        tagline={`${sc.difficultyLabel} • ${sc.tagline}`}
                        description={sc.description}
                        buffs={sc.buffs}
                        debuffs={sc.debuffs}
                        selected={setup.scenario === sc.id}
                        onSelect={() => updateSetup({ scenario: sc.id })}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-serif text-base font-bold mb-2.5">
                  {setup.gameMode === 'newborn' ? '3. Mục tiêu Thắng lợi' : '2. Mục tiêu Thắng lợi'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {VICTORY_GOALS.map((goal) => (
                    <OptionCard
                      key={goal.id}
                      title={goal.name}
                      tagline={goal.tagline}
                      description={goal.requirementText}
                      selected={setup.victoryGoal === goal.id}
                      disabled={compat.victoryGoals[goal.id].disabled}
                      disabledReason={compat.victoryGoals[goal.id].reason}
                      onSelect={() => updateSetup({ victoryGoal: goal.id })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <h3 className="font-serif text-base font-bold">
                    {setup.gameMode === 'newborn'
                      ? '4. Kịch bản Bất đối xứng (Tùy chọn)'
                      : '3. Kịch bản Bất đối xứng (Tùy chọn)'}
                  </h3>
                  {setup.asymmetricScenario && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs h-7"
                      onClick={() => updateSetup({ asymmetricScenario: null })}
                    >
                      Bỏ chọn kịch bản
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ASYMMETRIC_SCENARIOS.map((sc) => (
                    <OptionCard
                      key={sc.id}
                      title={sc.name}
                      tagline={`${sc.difficultyLabel} • ${sc.tagline}`}
                      description={`${sc.description} Mục tiêu: ${sc.victoryConditionLabel}`}
                      selected={setup.asymmetricScenario === sc.id}
                      onSelect={() =>
                        updateSetup({
                          asymmetricScenario: setup.asymmetricScenario === sc.id ? null : sc.id,
                          multipolarEnabled:
                            sc.id === 'bufferState' ? true : setup.multipolarEnabled,
                        })
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-lg border p-4 bg-muted/25 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 max-w-2xl">
                  <div className="font-serif font-bold text-sm">
                    Thế giới Đa cực & Dịch chuyển Trật tự Toàn cầu
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Bật chế độ này để môi trường quốc tế luân chuyển theo chu kỳ giữa Trật tự Pháp quyền, Chiến tranh Lạnh Mới và Đa cực Vô chính phủ.
                  </p>
                </div>
                <Button
                  variant={setup.multipolarEnabled ? 'default' : 'outline'}
                  size="sm"
                  onClick={() =>
                    updateSetup({ multipolarEnabled: !setup.multipolarEnabled })
                  }
                >
                  {setup.multipolarEnabled ? 'Đang bật Đa cực' : 'Bật Thế giới Đa cực'}
                </Button>
              </div>
            </div>
          )}

          {step === 6 && (
            <ConstitutionSummary
              setup={setup}
              validation={validation}
              onEnact={() => enactConstitution(setup)}
            />
          )}
        </div>

        {/* Điều hướng dưới cùng */}
        <div className="flex items-center justify-between border-t pt-4">
          <Button
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            Bước trước
          </Button>
          <span className="text-xs text-muted-foreground">
            Bước {step + 1} / {STEPS.length}
          </span>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))} className="gap-1.5">
              Tiếp tục
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <div />
          )}
        </div>
      </div>
    </div>
  );
}
