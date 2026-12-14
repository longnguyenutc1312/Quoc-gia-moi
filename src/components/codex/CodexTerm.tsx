import { CODEX_MAP } from '@/data';
import { Badge } from '@/components/ui/badge';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

const CATEGORY_LABELS: Record<string, string> = {
  quocTe: 'Luật Quốc tế',
  hienPhap: 'Hiến pháp',
  chinhTri: 'Chính trị học',
  kinhTe: 'Kinh tế học',
  hanhChinh: 'Hành chính công',
};

interface CodexTermProps {
  codexId: string;
  label: string;
}

export function CodexTerm({ codexId, label }: CodexTermProps) {
  const entry = CODEX_MAP[codexId];
  if (!entry) {
    return <span>{label}</span>;
  }

  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => e.stopPropagation()}
          className="inline cursor-help border-b border-dashed border-primary/70 font-medium text-primary hover:bg-primary/10 px-0.5 rounded-sm transition-colors"
        >
          {label}
        </span>
      </HoverCardTrigger>
      <HoverCardContent className="w-80 text-left">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <span className="font-serif text-sm font-bold text-foreground">{entry.term}</span>
            <Badge variant="outline" className="shrink-0 text-[10px]">
              {CATEGORY_LABELS[entry.category] ?? entry.category}
            </Badge>
          </div>
          <p className="text-xs leading-relaxed text-foreground/90">{entry.short}</p>
          {entry.inGame && (
            <p className="rounded bg-primary/10 px-2 py-1 text-[11px] leading-snug text-primary">
              <span className="font-semibold">Trong game:</span> {entry.inGame}
            </p>
          )}
          <p className="text-[11px] italic text-muted-foreground">Nguồn: {entry.source}</p>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
