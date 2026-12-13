import type { DerivedModifiers, ModifierKey } from '@/types';
import {
  CAPABILITY_LABELS,
  DEFAULT_MODIFIER_VALUES,
  MODIFIER_LABELS,
} from '@/engine/modifiers';
import { Badge } from '@/components/ui/badge';

interface ModifierListProps {
  derived: DerivedModifiers;
  compact?: boolean;
}

const LOWER_IS_BETTER = new Set<ModifierKey>([
  'regionalUnrestMult',
  'secessionRiskMult',
  'amendmentDifficulty',
  'courtStrikeMult',
  'corruptionDrift',
  'coupRiskMult',
  'gridlockChance',
  'polarizationDrift',
  'crisisReactionDelay',
  'adminCostMult',
  'approvalVolatility',
]);

function formatModValue(key: ModifierKey, val: number): string {
  const def = DEFAULT_MODIFIER_VALUES[key];
  if (def === 1) {
    const pct = Math.round((val - 1) * 100);
    return `${pct > 0 ? '+' : ''}${pct}%`;
  }
  const rounded = Math.round(val * 100) / 100;
  return `${rounded > 0 ? '+' : ''}${rounded}`;
}

export function ModifierList({ derived, compact = false }: ModifierListProps) {
  const activeEntries = (Object.keys(derived.values) as ModifierKey[])
    .filter((key) => Math.abs(derived.values[key] - DEFAULT_MODIFIER_VALUES[key]) > 0.001)
    .map((key) => {
      const val = derived.values[key];
      const def = DEFAULT_MODIFIER_VALUES[key];
      const isPositiveDelta = val > def;
      const good = LOWER_IS_BETTER.has(key) ? !isPositiveDelta : isPositiveDelta;
      return { key, val, good };
    });

  const caps = Array.from(derived.capabilities);

  return (
    <div className="space-y-3">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
          Hệ số Thể chế Tổng hợp
        </div>
        {activeEntries.length === 0 ? (
          <p className="text-xs text-muted-foreground">Không có biến thiên đáng kể so với chuẩn.</p>
        ) : (
          <div className={compact ? 'space-y-1' : 'grid grid-cols-1 sm:grid-cols-2 gap-1.5'}>
            {activeEntries.map(({ key, val, good }) => (
              <div
                key={key}
                className="flex items-center justify-between rounded border bg-card/80 px-2.5 py-1 text-xs"
              >
                <span className="text-foreground/90">{MODIFIER_LABELS[key]}</span>
                <span
                  className={
                    good
                      ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                      : 'font-semibold text-rose-700 dark:text-rose-300'
                  }
                >
                  {formatModValue(key, val)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">
          Công cụ Quyền lực Mở khóa ({caps.length})
        </div>
        <div className="flex flex-wrap gap-1.5">
          {caps.length === 0 ? (
            <span className="text-xs text-muted-foreground">Không có công cụ đặc thù.</span>
          ) : (
            caps.map((cap) => (
              <Badge key={cap} variant="secondary" className="text-[11px]">
                {CAPABILITY_LABELS[cap]}
              </Badge>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
