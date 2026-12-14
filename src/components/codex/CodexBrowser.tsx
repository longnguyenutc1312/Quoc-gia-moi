import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { CODEX_LIST } from '@/data';
import { useUiStore } from '@/store/useUiStore';
import type { CodexEntry } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const CATEGORY_LABELS: Record<CodexEntry['category'] | 'all', string> = {
  all: 'Tất cả',
  quocTe: 'Luật Quốc tế',
  hienPhap: 'Hiến pháp',
  chinhTri: 'Chính trị học',
  kinhTe: 'Kinh tế',
  hanhChinh: 'Hành chính',
};

export function CodexBrowser() {
  const codexOpen = useUiStore((s) => s.codexOpen);
  const closeCodex = useUiStore((s) => s.closeCodex);
  const codexSearch = useUiStore((s) => s.codexSearch);
  const setCodexSearch = useUiStore((s) => s.setCodexSearch);
  const [category, setCategory] = useState<CodexEntry['category'] | 'all'>('all');

  const filtered = useMemo(() => {
    const q = codexSearch.trim().toLowerCase();
    return CODEX_LIST.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.id.toLowerCase().replace(/_/g, '-').includes(q) ||
        entry.id.toLowerCase().includes(q) ||
        entry.term.toLowerCase().includes(q) ||
        entry.short.toLowerCase().includes(q) ||
        (entry.inGame?.toLowerCase().includes(q) ?? false) ||
        entry.source.toLowerCase().includes(q)
      );
    });
  }, [codexSearch, category]);

  return (
    <Dialog open={codexOpen} onOpenChange={(open) => (!open ? closeCodex() : undefined)}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif">
            <BookOpen className="h-5 w-5 text-primary" />
            Bách khoa Pháp lý &amp; Khoa học Chính trị ({CODEX_LIST.length} mục)
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            Tra cứu nhanh học thuyết Luật Quốc tế, Hiến pháp, Kinh tế vĩ mô và Bộ máy nhà nước.
          </p>
        </DialogHeader>

        <div className="space-y-2.5">
          <div className="relative">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={codexSearch}
              onChange={(e) => setCodexSearch(e.target.value)}
              placeholder="Tìm thuật ngữ (vd: UNCLOS, Estrada, Coup-proofing, Laffer...)"
              className="w-full rounded-md border bg-background pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(CATEGORY_LABELS) as Array<CodexEntry['category'] | 'all'>).map((cat) => (
                <Button
                  key={cat}
                  size="sm"
                  variant={category === cat ? 'default' : 'outline'}
                  className="h-7 text-xs"
                  onClick={() => setCategory(cat)}
                >
                  {CATEGORY_LABELS[cat]}
                </Button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              Hiển thị <strong className="text-foreground">{filtered.length}</strong> /{' '}
              {CODEX_LIST.length} mục
            </span>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto pr-2 mt-1">
          <div className="space-y-2.5 pb-4">
            {filtered.length === 0 ? (
              <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                Không tìm thấy thuật ngữ phù hợp.
              </div>
            ) : (
              filtered.map((entry) => (
                <div key={entry.id} className="rounded-md border bg-card/70 p-3 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-serif text-sm font-bold text-foreground">
                      {entry.term}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {CATEGORY_LABELS[entry.category]}
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-foreground/90">{entry.short}</p>
                  {entry.inGame && (
                    <p className="rounded bg-primary/10 px-2 py-1 text-[11px] leading-snug text-primary">
                      <span className="font-semibold">Trong game:</span> {entry.inGame}
                    </p>
                  )}
                  <div className="text-[11px] text-muted-foreground">
                    Nguồn tham chiếu: <span className="font-medium">{entry.source}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
