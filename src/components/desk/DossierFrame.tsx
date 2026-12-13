import type { ReactNode } from 'react';
import { Landmark } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface DossierFrameProps {
  dossierCode: string;
  quarterLabel: string;
  classification?: string;
  title: string;
  children: ReactNode;
}

export function DossierFrame({
  dossierCode,
  quarterLabel,
  classification = 'HỒ SƠ HÀNH CHÍNH',
  title,
  children,
}: DossierFrameProps) {
  return (
    <div className="rounded-lg border-2 border-dossier-border bg-dossier shadow-sm overflow-hidden">
      <div className="border-b border-dossier-border/80 bg-card/60 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
            <Landmark className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {dossierCode} • {quarterLabel}
            </div>
            <h2 className="font-serif text-lg font-bold text-foreground leading-tight">{title}</h2>
          </div>
        </div>
        <Badge variant="outline" className="font-serif text-[10px] tracking-wider">
          {classification}
        </Badge>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}
