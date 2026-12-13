import { useEffect, useState } from 'react';
import { Award, BookMarked, Lock, Trash2, Trophy } from 'lucide-react';
import { LEGACY_ARCHETYPES } from '@/data/legacyArchetypes';
import { clearLegacyArchive, loadLegacyArchive } from '@/engine/legacy/archetypes';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function HallOfFameDialog() {
  const open = useUiStore((s) => s.hallOfFameOpen);
  const setOpen = useUiStore((s) => s.setHallOfFameOpen);
  const [archive, setArchive] = useState(() => loadLegacyArchive());

  useEffect(() => {
    if (open) {
      setArchive(loadLegacyArchive());
    }
  }, [open]);

  const unlockedSet = new Set(archive.unlockedArchetypeIds);

  const handleClear = () => {
    clearLegacyArchive();
    setArchive({ unlockedArchetypeIds: [], records: [] });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif text-xl">
            <Trophy className="h-5 w-5 text-amber-600" />
            Phòng Trưng bày Danh hiệu Sử học ({unlockedSet.size}/{LEGACY_ARCHETYPES.length})
          </DialogTitle>
          <DialogDescription>
            Lưu trữ bền vững các phán quyết của Sách Giáo khoa Lịch sử 30 năm sau qua mọi nhiệm kỳ.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="archetypes" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="archetypes">
              Bộ sưu tập Danh hiệu ({unlockedSet.size}/{LEGACY_ARCHETYPES.length})
            </TabsTrigger>
            <TabsTrigger value="history">
              Biên niên sử Đã hoàn thành ({archive.records.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="archetypes" className="mt-3 max-h-[58vh] overflow-y-auto pr-1">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {LEGACY_ARCHETYPES.map((arch) => {
                const unlocked = unlockedSet.has(arch.id);
                return (
                  <div
                    key={arch.id}
                    className={`rounded-lg border p-3 text-xs space-y-1.5 ${
                      unlocked
                        ? 'border-amber-600/40 bg-amber-50/40 dark:bg-amber-950/15'
                        : 'bg-muted/30 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-serif font-semibold text-sm">
                        {unlocked ? (
                          <Award className="h-4 w-4 text-amber-600 shrink-0" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        )}
                        <span>{arch.name}</span>
                      </div>
                      <Badge variant={unlocked ? 'default' : 'outline'} className="text-[10px]">
                        {unlocked ? 'Đã mở khóa' : 'Chưa mở'}
                      </Badge>
                    </div>
                    <div className="text-[11px] font-medium text-muted-foreground">
                      {arch.subtitle}
                    </div>
                    {unlocked ? (
                      <p className="italic text-foreground/90 border-l-2 border-amber-500 pl-2">
                        “{arch.textbookQuote}”
                      </p>
                    ) : (
                      <p className="text-muted-foreground">
                        Gợi ý: {arch.criteriaHint}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-3 max-h-[58vh] overflow-y-auto pr-1 space-y-2.5">
            {archive.records.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                Chưa có nhiệm kỳ nào hoàn thành. Kết thúc một ván chơi để ghi tên vào Biên niên sử.
              </div>
            ) : (
              <>
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 gap-1 text-xs text-rose-600"
                    onClick={handleClear}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Xóa lịch sử lưu trữ
                  </Button>
                </div>
                {archive.records.map((rec) => (
                  <div key={rec.id} className="rounded-lg border p-3 text-xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-serif font-semibold text-sm">
                        <BookMarked className="h-4 w-4 text-primary" />
                        <span>
                          {rec.nationName} — {rec.archetypeName}
                        </span>
                      </div>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        Điểm Di sản: {rec.finalLegacyScore}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Cầm quyền {rec.yearsInPower} năm • Kết cục 30 năm: {rec.futureOutcome} • Điểm nền tảng:{' '}
                      {rec.foundationScore}
                    </div>
                    <p className="italic text-muted-foreground">“{rec.textbookExcerpt}”</p>
                  </div>
                ))}
              </>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
