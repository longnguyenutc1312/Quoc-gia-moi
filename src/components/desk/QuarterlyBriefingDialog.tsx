import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  FileText,
  Landmark,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ADVISOR_MAP } from '@/data/advisors';
import { generateAdvisorBriefing } from '@/engine/advisor/advisorEngine';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/store/useGameStore';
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

export function QuarterlyBriefingDialog() {
  const game = useGameStore((s) => s.game);
  const quarterlyBriefing = useUiStore((s) => s.quarterlyBriefing);
  const closeQuarterlyBriefing = useUiStore((s) => s.closeQuarterlyBriefing);
  const autoQuarterlyBriefing = useUiStore((s) => s.autoQuarterlyBriefing);
  const setAutoQuarterlyBriefing = useUiStore((s) => s.setAutoQuarterlyBriefing);
  const setAdvisorDialogOpen = useUiStore((s) => s.setAdvisorDialogOpen);

  if (!game || !quarterlyBriefing) return null;

  const activeAdvisor = game.advisor?.activeAdvisorId
    ? ADVISOR_MAP[game.advisor.activeAdvisorId]
    : null;
  const topInsights = activeAdvisor ? generateAdvisorBriefing(game).slice(0, 2) : [];
  const hasMilestones =
    quarterlyBriefing.activatedPolicies.length > 0 ||
    quarterlyBriefing.completedInfra.length > 0 ||
    quarterlyBriefing.drawnEvents.length > 0;

  return (
    <Dialog
      open={quarterlyBriefing !== null}
      onOpenChange={(open) => {
        if (!open) closeQuarterlyBriefing();
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-primary" />
            Báo cáo Đầu Quý — {quarterlyBriefing.quarterLabel}
          </DialogTitle>
          <DialogDescription>
            Tóm tắt nhanh biến động 5 chỉ số cốt lõi, ngân sách, các mốc hoàn tất và tham mưu nóng đầu Quý.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5 text-xs">
          {/* 1. Biến động 5 Chỉ số Cốt lõi & Ngân sách */}
          <div className="space-y-1.5">
            <div className="font-semibold uppercase tracking-wide text-[11px] text-muted-foreground">
              Biến động Chỉ số &amp; Ngân sách
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {quarterlyBriefing.deltas.map((item) => {
                const isPos = item.delta > 0.01;
                const isNeg = item.delta < -0.01;
                return (
                  <div
                    key={item.key}
                    className={cn(
                      'rounded-md border px-2.5 py-2',
                      isPos
                        ? 'border-emerald-500/35 bg-emerald-500/5'
                        : isNeg
                          ? 'border-rose-500/35 bg-rose-500/5'
                          : 'bg-muted/30',
                    )}
                  >
                    <div className="text-[11px] text-muted-foreground">{item.label}</div>
                    <div className="mt-0.5 flex items-baseline justify-between gap-1">
                      <span className="font-bold text-sm text-foreground">{item.valueText}</span>
                      <span
                        className={cn(
                          'text-[11px] font-semibold',
                          isPos
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : isNeg
                              ? 'text-rose-700 dark:text-rose-300'
                              : 'text-muted-foreground',
                        )}
                      >
                        {item.deltaText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Các mốc vừa hoàn tất */}
          <div className="rounded-md border bg-card/60 p-3 space-y-1.5">
            <div className="font-semibold uppercase tracking-wide text-[11px] text-muted-foreground flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
              Các mốc vừa hoàn tất
            </div>
            {!hasMilestones ? (
              <p className="text-[11px] text-muted-foreground">
                Không có chính sách hết độ trễ, công trình hoàn tất hay hồ sơ sự kiện mới trong Quý này.
              </p>
            ) : (
              <ul className="space-y-1 text-[11px]">
                {quarterlyBriefing.activatedPolicies.length > 0 && (
                  <li className="flex items-start gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <span className="font-semibold">Chính sách hết độ trễ: </span>
                      {quarterlyBriefing.activatedPolicies.join(', ')}
                    </span>
                  </li>
                )}
                {quarterlyBriefing.completedInfra.length > 0 && (
                  <li className="flex items-start gap-1.5">
                    <Landmark className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                    <span>
                      <span className="font-semibold">Công trình BOT/BT hoàn thành: </span>
                      {quarterlyBriefing.completedInfra.join(', ')}
                    </span>
                  </li>
                )}
                {quarterlyBriefing.drawnEvents.length > 0 && (
                  <li className="flex items-start gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <span className="font-semibold">Sự kiện mới rút: </span>
                      {quarterlyBriefing.drawnEvents.join(', ')}
                    </span>
                  </li>
                )}
              </ul>
            )}
          </div>

          {/* 3. Khuyến nghị nóng nhất từ Cố vấn */}
          <div
            className={cn(
              'rounded-md border border-l-4 p-3 space-y-1.5',
              topInsights.some((i) => i.severity === 'critical')
                ? 'border-l-rose-600 bg-rose-500/5 border-rose-500/30'
                : 'border-l-primary bg-primary/5 border-primary/25',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold text-xs flex items-center gap-1.5">
                <UserCheck className="h-3.5 w-3.5 text-primary" />
                Khuyến nghị từ Cố vấn
                {activeAdvisor && (
                  <span className="text-[11px] font-normal text-muted-foreground">
                    ({activeAdvisor.name})
                  </span>
                )}
              </div>
              {!activeAdvisor && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-6 px-2 text-[11px]"
                  onClick={() => {
                    closeQuarterlyBriefing();
                    setAdvisorDialogOpen(true);
                  }}
                >
                  Mở Phòng Cố vấn
                </Button>
              )}
            </div>

            {!activeAdvisor ? (
              <p className="text-[11px] text-muted-foreground">
                Chính phủ chưa bổ nhiệm Cố vấn Chiến lược. Thuê cố vấn để nhận cảnh báo sớm về rủi ro ngân sách, lạm phát và an ninh.
              </p>
            ) : topInsights.length === 0 ? (
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                Không có cảnh báo khẩn cấp nào được ghi nhận đầu Quý này.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {topInsights.map((ins) => (
                  <li key={ins.id} className="text-[11px] flex items-start gap-1.5">
                    {ins.severity === 'critical' ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
                    ) : ins.severity === 'warning' ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold">{ins.title}</span>
                        {ins.severity === 'critical' && (
                          <Badge variant="destructive" className="h-4 px-1 text-[9px]">
                            Khẩn cấp
                          </Badge>
                        )}
                      </div>
                      <div className="text-muted-foreground">{ins.suggestedAction}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t">
          <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoQuarterlyBriefing}
              onChange={(e) => setAutoQuarterlyBriefing(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-input accent-primary"
            />
            Tự động hiện báo cáo đầu mỗi Quý
          </label>
          <Button onClick={closeQuarterlyBriefing}>Bắt đầu điều hành Quý mới</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
