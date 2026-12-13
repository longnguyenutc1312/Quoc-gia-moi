import { CheckCircle2, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { CodexText } from '@/components/codex/CodexText';

interface OptionCardProps {
  title: string;
  tagline: string;
  description: string;
  examples?: string;
  buffs?: string[];
  debuffs?: string[];
  selected: boolean;
  disabled?: boolean;
  disabledReason?: string;
  onSelect: () => void;
}

export function OptionCard({
  title,
  tagline,
  description,
  examples,
  buffs = [],
  debuffs = [],
  selected,
  disabled = false,
  disabledReason,
  onSelect,
}: OptionCardProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'w-full text-left rounded-lg border p-4 transition-all flex flex-col gap-2.5',
        selected
          ? 'border-2 border-primary bg-primary/5 shadow-sm'
          : 'border-border bg-card hover:border-primary/50',
        disabled && 'cursor-not-allowed opacity-55 bg-muted/50 hover:border-border',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-serif text-base font-bold text-foreground">{title}</div>
          <div className="text-xs font-medium text-muted-foreground">{tagline}</div>
        </div>
        {disabled ? (
          <Badge variant="outline" className="shrink-0 gap-1 text-[10px]">
            <Lock className="h-3 w-3" />
            Không tương thích
          </Badge>
        ) : selected ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
        ) : null}
      </div>

      <p className="text-xs leading-relaxed text-foreground/90">
        <CodexText text={description} />
      </p>

      {examples && (
        <div className="text-[11px] text-muted-foreground">
          <span className="font-semibold">Ví dụ thực tế:</span> {examples}
        </div>
      )}

      {(buffs.length > 0 || debuffs.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
          {buffs.length > 0 && (
            <ul className="space-y-1 text-emerald-700 dark:text-emerald-300">
              {buffs.map((b, i) => (
                <li key={i}>+ {b}</li>
              ))}
            </ul>
          )}
          {debuffs.length > 0 && (
            <ul className="space-y-1 text-rose-700 dark:text-rose-300">
              {debuffs.map((d, i) => (
                <li key={i}>− {d}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {disabled && disabledReason && (
        <div className="rounded bg-destructive/10 px-2.5 py-1.5 text-[11px] text-destructive font-medium">
          {disabledReason}
        </div>
      )}
    </button>
  );
}
