import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Image,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { selectCurrentDossierCode } from '@/store/selectors';
import { ADVISOR_MAP, REGIME_MAP } from '@/data';
import { generateAdvisorBriefing } from '@/engine/advisor/advisorEngine';
import { getQuarterLabel } from '@/engine/core/calendar';
import { cn } from '@/lib/utils';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { NationDioramaCanvas } from '@/components/pixel/NationDioramaCanvas';
import { DossierFrame } from './DossierFrame';

export function BriefingReport() {
  const game = useGameStore((s) => s.game);
  const lastTurnSummary = useUiStore((s) => s.lastTurnSummary);
  const setAdvisorDialogOpen = useUiStore((s) => s.setAdvisorDialogOpen);
  const [showDiorama, setShowDiorama] = useState(false);
  if (!game) return null;

  const dossierCode = selectCurrentDossierCode(game, 'BC');
  const regimeMeta = REGIME_MAP[game.setup.regime];
  const activeAdvisor = game.advisor?.activeAdvisorId
    ? ADVISOR_MAP[game.advisor.activeAdvisorId]
    : null;
  const allInsights = generateAdvisorBriefing(game);
  const topInsights = allInsights.slice(0, 2);
  const hasCritical = topInsights.some((ins) => ins.severity === 'critical');
  const hasWarning = !hasCritical && topInsights.some((ins) => ins.severity === 'warning');
  const tierBadge = activeAdvisor ? `Cấp ${activeAdvisor.tier}` : null;

  return (
    <DossierFrame
      title={`Báo cáo Tình hình Quốc gia — ${getQuarterLabel(game.calendar)}`}
      dossierCode={dossierCode}
      quarterLabel={getQuarterLabel(game.calendar)}
      classification="HỒ SƠ NỘI BỘ"
    >
      <div className="space-y-3">
        <div
          className={cn(
            'rounded-md border border-l-4 p-3 space-y-2 shadow-sm',
            hasCritical
              ? 'border-rose-500/40 border-l-rose-600 bg-rose-500/10'
              : hasWarning
                ? 'border-amber-500/40 border-l-amber-600 bg-amber-500/10'
                : 'border-primary/30 border-l-primary bg-primary/5',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-foreground">
              <UserCheck
                className={cn(
                  'h-4 w-4 shrink-0',
                  hasCritical ? 'text-rose-600' : 'text-primary',
                )}
              />
              <span>Tham mưu từ Cố vấn</span>
              {activeAdvisor && (
                <Badge variant="outline" className="h-4 px-1.5 text-[10px] font-medium">
                  {activeAdvisor.name} • {tierBadge}
                </Badge>
              )}
              {hasCritical && (
                <Badge variant="destructive" className="h-4 px-1.5 text-[10px]">
                  Khẩn cấp
                </Badge>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              variant="default"
              className="h-7 px-2.5 text-[11px] font-semibold shadow-sm"
              onClick={() => setAdvisorDialogOpen(true)}
            >
              Mở Phòng Cố vấn
            </Button>
          </div>
          {!activeAdvisor ? (
            <p className="text-[11px] text-foreground/85 leading-relaxed">
              Chưa bổ nhiệm Cố vấn Chiến lược. Hãy mở Phòng Cố vấn để tuyển chọn quân sư theo cấp bậc nhằm soi thấu rủi ro ẩn và nhận cảnh báo sớm mỗi Quý.
            </p>
          ) : topInsights.length === 0 ? (
            <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
              Không có cảnh báo khẩn cấp trong phạm vi theo dõi Quý này.
            </p>
          ) : (
            <ul className="space-y-1.5 text-[11px]">
              {topInsights.map((ins) => (
                <li key={ins.id} className="flex items-start gap-1.5 text-foreground/90">
                  {ins.severity === 'critical' ? (
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
                  ) : ins.severity === 'warning' ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-semibold">{ins.title}:</span> {ins.suggestedAction}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lastTurnSummary &&
          lastTurnSummary.turn === game.calendar.turn &&
          (lastTurnSummary.activatedPolicies.length > 0 || lastTurnSummary.highlights.length > 0) && (
            <div className="rounded-md border border-primary/30 bg-primary/5 p-2.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Biến động lớn nhất vừa qua
              </div>
              {lastTurnSummary.activatedPolicies.length > 0 && (
                <div className="text-[11px] text-foreground">
                  <span className="font-medium">Chính sách vừa hoàn tất độ trễ: </span>
                  {lastTurnSummary.activatedPolicies.join(', ')}
                </div>
              )}
              {lastTurnSummary.highlights.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {lastTurnSummary.highlights.map((h) => (
                    <Badge
                      key={h.label}
                      variant="outline"
                      className={cn(
                        'text-[10px] font-semibold',
                        h.positive
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300',
                      )}
                    >
                      {h.label} {h.deltaText}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}

        <p className="text-xs text-muted-foreground leading-relaxed">
          <CodexText text={regimeMeta.description} />
        </p>

        {game.calendar.turn === 1 && game.startingTrait && (
          <div className="rounded-md border border-amber-500/35 bg-amber-500/10 p-2.5 text-xs">
            <div className="font-semibold text-amber-800 dark:text-amber-300">Đặc điểm Khởi đầu: {game.startingTrait}</div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Đặc điểm này được rút theo seed và định hình một phần nguồn lực ban đầu của quốc gia.</p>
          </div>
        )}

        <div className="rounded-md border bg-card/60 p-2 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Image className="h-3.5 w-3.5 text-primary" />
              Toàn cảnh Đất nước
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-6 px-2 text-[11px] gap-1"
              onClick={() => setShowDiorama((prev) => !prev)}
            >
              {showDiorama ? (
                <>
                  Thu gọn
                  <ChevronUp className="h-3 w-3" />
                </>
              ) : (
                <>
                  Mở xem
                  <ChevronDown className="h-3 w-3" />
                </>
              )}
            </Button>
          </div>
          {showDiorama && <NationDioramaCanvas game={game} compact />}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            Nhật ký điều hành &amp; cập nhật gần đây
          </div>
          <ul className="space-y-1.5 text-xs">
            {game.log.slice(0, 6).map((entry, idx) => (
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
      </div>
    </DossierFrame>
  );
}
