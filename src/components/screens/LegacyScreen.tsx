import { BookOpenCheck, Compass, FastForward, History, Quote, Scale, Sparkles } from 'lucide-react';
import type { ExitType, FutureOutcome, GameState } from '@/types';
import { buildLegacyRecord } from '@/engine/legacy/archetypes';
import { deriveNationVisuals } from '@/lib/pixelArt/sceneState';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NationDioramaCanvas } from '@/components/pixel/NationDioramaCanvas';
import { PixelBadgeCanvas } from '@/components/pixel/PixelBadgeCanvas';

interface LegacyScreenProps {
  game: GameState;
  hideDiorama?: boolean;
}

const FUTURE_META: Record<
  FutureOutcome,
  { label: string; badgeClass: string; summary: string }
> = {
  GOLDEN_AGE: {
    label: 'KỶ NGUYÊN HÓA RỒNG (THỊNH VƯỢNG BỀN VỮNG)',
    badgeClass: 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border-emerald-600/40',
    summary: '30 năm sau, các nền tảng thể chế và công nghệ phát huy cộng hưởng mạnh mẽ.',
  },
  STAGNATION: {
    label: 'ỔN ĐỊNH TRONG BẪY THU NHẬP TRUNG BÌNH',
    badgeClass: 'bg-amber-600/15 text-amber-700 dark:text-amber-300 border-amber-600/40',
    summary: '30 năm sau, quốc gia giữ được trật tự nhưng tăng trưởng chậm lại rõ rệt.',
  },
  COLLAPSE: {
    label: 'KHỦNG HOẢNG KÉO DÀI & SUY THOÁI HẬU NHIỆM KỲ',
    badgeClass: 'bg-rose-600/15 text-rose-700 dark:text-rose-300 border-rose-600/40',
    summary: '30 năm sau, những món nợ cơ cấu, già hóa dân số và tham nhũng bùng phát dữ dội.',
  },
};

const EXIT_LABELS: Record<ExitType, string> = {
  TERM_END: 'Hoàn thành nhiệm kỳ hòa bình',
  LOST_ELECTION: 'Chuyển giao sau thất cử / bất tín nhiệm',
  COUP_OR_REVOLT: 'Rời ghế do đảo chính / biến động thể chế',
};

export function LegacyScreen({ game, hideDiorama = false }: LegacyScreenProps) {
  const setHallOfFameOpen = useUiStore((s) => s.setHallOfFameOpen);
  const startDynasty = useGameStore((s) => s.startDynasty);
  const record = game.legacy ?? buildLegacyRecord(game);
  const visuals = deriveNationVisuals(game);
  const future = FUTURE_META[record.futureOutcome];
  const isRegimeShock = record.exitType === 'COUP_OR_REVOLT';

  return (
    <div className="space-y-4">
      {!hideDiorama && (
        <NationDioramaCanvas game={game} legacyRecord={record} showExportActions />
      )}
      <Card className="border-2 border-amber-700/30 bg-amber-50/40 dark:bg-amber-950/15">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              <BookOpenCheck className="h-4 w-4" />
              Sách Giáo khoa Lịch sử Quốc gia — Ấn bản 30 Năm Sau
            </div>
            <Badge variant="outline" className={future.badgeClass}>
              {future.label}
            </Badge>
          </div>
          <CardTitle className="font-serif text-xl sm:text-2xl pt-1 flex items-center gap-2.5">
            <PixelBadgeCanvas badgeId={record.archetypeId} size={44} unlocked />
            <span>Danh hiệu Sử học: {record.archetypeName}</span>
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {EXIT_LABELS[record.exitType]} • Thời gian cầm quyền: {record.yearsInPower} năm •
            Điểm Di sản chung cuộc: <strong>{record.finalLegacyScore}</strong>
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <blockquote className="rounded-lg border-l-4 border-amber-600 bg-background/80 p-3.5 text-sm italic leading-relaxed">
            <div className="flex items-start gap-2">
              <Quote className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>“{record.textbookExcerpt}”</span>
            </div>
          </blockquote>

          <div className="rounded-md border bg-background/70 p-3 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-foreground">
              <History className="h-3.5 w-3.5 text-primary" />
              Hiệu ứng Lăng kính Sử học (Độ lệch:{' '}
              <span className="font-mono">
                {record.historianBias >= 0 ? `+${record.historianBias}` : record.historianBias}
              </span>
              )
            </div>
            <p className="text-muted-foreground leading-relaxed">{record.historiographyNote}</p>
            <p className="text-muted-foreground">{future.summary}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded border bg-background/70 p-2.5">
              <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Compass className="h-3 w-3" />
                Điểm Nền tảng
              </div>
              <div className="font-bold text-sm mt-0.5">{record.foundationScore}</div>
            </div>
            <div className="rounded border bg-background/70 p-2.5">
              <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Scale className="h-3 w-3" />
                Pháp quyền cuối kỳ
              </div>
              <div className="font-bold text-sm mt-0.5">
                {Math.round(record.endSnapshot.ruleOfLaw * 100)}%
              </div>
            </div>
            <div className="rounded border bg-background/70 p-2.5">
              <div className="text-[10px] text-muted-foreground">Công nghệ lõi</div>
              <div className="font-bold text-sm mt-0.5">{record.endSnapshot.coreTech}/100</div>
            </div>
            <div className="rounded border bg-background/70 p-2.5">
              <div className="text-[10px] text-muted-foreground">Nợ công / GDP</div>
              <div className="font-bold text-sm mt-0.5">
                {Math.round(record.endSnapshot.debtToGdp * 100)}%
              </div>
            </div>
          </div>

          {visuals.unlockedMilestones.length > 0 && (
            <div className="rounded-md border bg-background/70 p-3 space-y-2">
              <div className="text-xs font-semibold text-foreground">
                Thành tựu Quốc gia đạt được ({visuals.unlockedMilestones.length})
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {visuals.unlockedMilestones.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-2 rounded border bg-card/70 p-2 text-xs"
                  >
                    <PixelBadgeCanvas badgeId={m.badgeId} size={28} unlocked />
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{m.label}</div>
                      <div className="text-[10px] text-muted-foreground line-clamp-2">
                        {m.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              variant="default"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => startDynasty(isRegimeShock ? 'regimeShift' : 'peaceful')}
            >
              <FastForward className="h-3.5 w-3.5" />
              Chơi nối tiếp — Thế hệ mới ({isRegimeShock ? '+5 năm' : '+20 năm'})
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => setHallOfFameOpen(true)}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Mở Phòng Danh hiệu Sử học
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
