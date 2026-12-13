import { ArrowRightCircle, CheckCircle2, Clock } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { selectCurrentDossierCode } from '@/store/selectors';
import { formatQuarterYear } from '@/lib/format';
import { playStampSound } from '@/lib/sound';
import { REGIME_MAP, STATE_STRUCTURE_MAP } from '@/data';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { CodexText } from '@/components/codex/CodexText';
import { DossierFrame } from './DossierFrame';

export function BriefingReport() {
  const game = useGameStore((s) => s.game);
  const endTurn = useGameStore((s) => s.endTurn);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const soundEnabled = useUiStore((s) => s.soundEnabled);

  if (!game) return null;

  const regimeMeta = REGIME_MAP[game.setup.regime];
  const structureMeta = STATE_STRUCTURE_MAP[game.setup.stateStructure];
  const dossierCode = selectCurrentDossierCode(game, 'BC');
  const quarterLabel = formatQuarterYear(game.calendar);

  const handleEndTurn = () => {
    playStampSound(soundEnabled);
    triggerStamp('ĐÃ PHÊ DUYỆT', 'blue', 700);
    endTurn();
  };

  return (
    <DossierFrame
      dossierCode={dossierCode}
      quarterLabel={quarterLabel}
      title={`Báo cáo Tình hình ${quarterLabel}`}
      classification="TRÌNH NGUYÊN THỦ"
    >
      <div className="space-y-4 text-sm leading-relaxed">
        <p className="font-serif text-foreground/95">
          Kính trình Nguyên thủ <strong>{game.setup.name}</strong>. Bộ máy hành chính tại Thủ đô{' '}
          <strong>{game.setup.capital}</strong> đang vận hành theo cấu trúc{' '}
          <strong>{structureMeta.name}</strong> và chính thể <strong>{regimeMeta.name}</strong>.
        </p>

        <div className="rounded-md border bg-card/85 p-3.5 text-xs space-y-2">
          <div className="font-semibold text-primary">Tóm tắt nền tảng pháp lý hiện hành:</div>
          <p className="text-muted-foreground leading-relaxed">
            <CodexText text={regimeMeta.description} />
          </p>
          <p className="text-muted-foreground leading-relaxed">
            <CodexText text="Các quyết sách kinh tế – xã hội cần tôn trọng [[khe_uoc_xa_hoi|Khế ước xã hội]] và lưu ý tác động của [[duong_cong_laffer|Đường cong Laffer]] khi điều chỉnh thuế suất ở các giai đoạn tiếp theo." />
          </p>
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            Nhật ký điều hành gần đây
          </div>
          <ul className="space-y-1.5 text-xs">
            {game.log.slice(0, 5).map((entry, idx) => (
              <li
                key={`${entry.turn}-${idx}`}
                className="flex items-start gap-2 rounded border bg-card/70 px-3 py-2"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-muted-foreground mr-1.5">
                    [Lượt {entry.turn}]
                  </span>
                  <span>{entry.text}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-dossier-border/70">
          <span className="text-xs text-muted-foreground">
            Phiên bản nền tảng Phase 1: Hoàn tất xem xét báo cáo để chuyển sang Quý tiếp theo.
          </span>
          <Button onClick={handleEndTurn} size="lg" className="gap-2 font-serif">
            Kết thúc Quý
            <ArrowRightCircle className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </DossierFrame>
  );
}
