import { AlertTriangle, CheckCircle2, Stamp, XCircle } from 'lucide-react';
import type { NationSetup } from '@/types';
import {
  CONSTITUTIONAL_REVIEW_MAP,
  ELECTORAL_SYSTEM_MAP,
  FOREIGN_DOCTRINE_MAP,
  GAME_MODES,
  LEGAL_SYSTEM_MAP,
  NEWBORN_SCENARIO_MAP,
  REGIME_MAP,
  STATE_STRUCTURE_MAP,
  VICTORY_GOALS,
} from '@/data';
import { computeDerivedModifiers } from '@/engine/modifiers';
import type { SetupValidationResult } from '@/engine/setup/validateSetup';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { FlagSvg } from './FlagSvg';
import { ModifierList } from './ModifierList';

interface ConstitutionSummaryProps {
  setup: NationSetup;
  validation: SetupValidationResult;
  onEnact: () => void;
}

export function ConstitutionSummary({ setup, validation, onEnact }: ConstitutionSummaryProps) {
  const derived = computeDerivedModifiers(setup);
  const modeMeta = GAME_MODES.find((m) => m.id === setup.gameMode);
  const goalMeta = VICTORY_GOALS.find((g) => g.id === setup.victoryGoal);
  const scenarioMeta = setup.scenario ? NEWBORN_SCENARIO_MAP[setup.scenario] : null;
  const doctrineMeta = FOREIGN_DOCTRINE_MAP[setup.startingDoctrine ?? 'bamboo'];

  return (
    <div className="space-y-5">
      <div className="rounded-lg border-2 border-dossier-border bg-dossier p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dossier-border/70 pb-4">
          <div className="flex items-center gap-3.5">
            <FlagSvg flag={setup.flag} className="w-20 h-14" />
            <div>
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
                Dự thảo Hiến pháp Lập quốc
              </div>
              <h3 className="font-serif text-xl font-bold text-foreground">
                {setup.name || 'Quốc gia chưa đặt tên'}
              </h3>
              <div className="text-xs text-muted-foreground">
                Thủ đô: <span className="font-medium text-foreground">{setup.capital || '—'}</span>
              </div>
            </div>
          </div>
          <Badge variant={validation.valid ? 'success' : 'destructive'} className="self-start">
            {validation.valid ? 'Hợp lệ — Sẵn sàng ban hành' : 'Cần xử lý mâu thuẫn'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="rounded border bg-card p-3">
            <div className="text-muted-foreground">Cấu trúc nhà nước</div>
            <div className="font-semibold mt-0.5">
              {STATE_STRUCTURE_MAP[setup.stateStructure].name}
            </div>
          </div>
          <div className="rounded border bg-card p-3">
            <div className="text-muted-foreground">Hình thức chính thể</div>
            <div className="font-semibold mt-0.5">{REGIME_MAP[setup.regime].name}</div>
          </div>
          <div className="rounded border bg-card p-3">
            <div className="text-muted-foreground">Hệ thống bầu cử</div>
            <div className="font-semibold mt-0.5">
              {ELECTORAL_SYSTEM_MAP[setup.electoralSystem].name}
            </div>
          </div>
          <div className="rounded border bg-card p-3">
            <div className="text-muted-foreground">Cơ chế Bảo hiến</div>
            <div className="font-semibold mt-0.5">
              {CONSTITUTIONAL_REVIEW_MAP[setup.constitutionalReview].name}
            </div>
          </div>
          <div className="rounded border bg-card p-3">
            <div className="text-muted-foreground">Hệ thống pháp luật</div>
            <div className="font-semibold mt-0.5">{LEGAL_SYSTEM_MAP[setup.legalSystem].name}</div>
          </div>
          <div className="rounded border bg-card p-3">
            <div className="text-muted-foreground">Chế độ &amp; Mục tiêu</div>
            <div className="font-semibold mt-0.5">
              {modeMeta?.name}
              {scenarioMeta ? ` (${scenarioMeta.name})` : ''}
            </div>
            <div className="text-[11px] text-primary mt-0.5">{goalMeta?.name}</div>
          </div>
        </div>

        <div className="rounded border bg-card p-3 text-xs space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-muted-foreground">Đường lối Đối ngoại Khởi đầu</span>
            <Badge variant="secondary" className="text-[10px]">
              {doctrineMeta.group}
            </Badge>
          </div>
          <div className="font-semibold">{doctrineMeta.name}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="text-emerald-700 dark:text-emerald-300">+ {doctrineMeta.advantages}</div>
            <div className="text-rose-700 dark:text-rose-300">- {doctrineMeta.constraints}</div>
          </div>
        </div>

        <Separator />

        <ModifierList derived={derived} />

        {validation.errors.length > 0 && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-destructive">
              <XCircle className="h-4 w-4" />
              Mâu thuẫn thể chế cần khắc phục:
            </div>
            <ul className="list-disc pl-5 text-xs text-destructive space-y-1">
              {validation.errors.map((err) => (
                <li key={err.code}>{err.message}</li>
              ))}
            </ul>
          </div>
        )}

        {validation.warnings.length > 0 && (
          <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              Lưu ý rủi ro hiến định:
            </div>
            <ul className="list-disc pl-5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              {validation.warnings.map((w) => (
                <li key={w.code}>{w.message}</li>
              ))}
            </ul>
          </div>
        )}

        {validation.valid && validation.warnings.length === 0 && (
          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
            <CheckCircle2 className="h-4 w-4" />
            Các trụ cột Hiến pháp đồng bộ và không có xung đột nghiêm trọng.
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Button
            size="lg"
            disabled={!validation.valid}
            onClick={onEnact}
            className="gap-2 font-serif tracking-wide"
          >
            <Stamp className="h-4 w-4" />
            Ban hành Hiến pháp
          </Button>
        </div>
      </div>
    </div>
  );
}
