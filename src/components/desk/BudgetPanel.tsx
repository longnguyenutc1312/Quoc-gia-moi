import { Building2, TrendingDown, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { MINISTRIES } from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { usePreviewImpact } from '@/hooks/usePreviewImpact';
import { getFundingTier } from '@/engine/economy/budget';
import { formatBillion } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';

const TIER_META = {
  cut: {
    label: 'Cắt giảm (<60%)',
    variant: 'destructive' as const,
  },
  maintain: {
    label: 'Duy trì (60–100%)',
    variant: 'secondary' as const,
  },
  invest: {
    label: 'Đầu tư mạnh (>100%)',
    variant: 'success' as const,
  },
};

export function BudgetPanel() {
  const game = useGameStore((s) => s.game);
  const setMinistryBudget = useGameStore((s) => s.setMinistryBudget);
  const { budgetSummary } = usePreviewImpact();

  if (!game || !budgetSummary) return null;

  const { report, totalRevenue, totalSpending, payrollShare } = budgetSummary;
  const isSurplus = report.balance >= 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-serif flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-primary" />
              Phân bổ Ngân sách 5 Bộ ngành
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Điều chỉnh tỷ lệ cấp ngân sách theo nhu cầu cơ bản (0%–150%). Vượt 100% giúp mở khóa
              chính sách cấp cao.
            </p>
          </div>
          <Badge variant={isSurplus ? 'success' : 'destructive'} className="text-xs font-bold gap-1">
            {isSurplus ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {isSurplus ? 'Thặng dư' : 'Thâm hụt'}: {isSurplus ? '+' : ''}
            {formatBillion(report.balance)}/Quý
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-md border bg-muted/40 p-2.5 text-xs">
          <div>
            <div className="text-[11px] text-muted-foreground">Tổng thu Quý</div>
            <div className="font-bold text-emerald-600">{formatBillion(totalRevenue)}</div>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">Tổng chi Quý</div>
            <div className="font-bold text-rose-600">{formatBillion(totalSpending)}</div>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">Chi thường xuyên</div>
            <div className="font-bold">
              {payrollShare}% ({formatBillion(report.spending.payroll)})
            </div>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">Thất thoát tham nhũng</div>
            <div className="font-bold text-amber-600">{formatBillion(report.corruptionLeak)}</div>
          </div>
        </div>

        <div className="space-y-3">
          {MINISTRIES.map((ministry) => {
            const pct = game.economy.budget[ministry.id] ?? 100;
            const tier = getFundingTier(pct);
            const tierInfo = TIER_META[tier];
            const cost = report.spending[ministry.id];

            return (
              <div key={ministry.id} className="rounded-md border bg-card/60 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold">{ministry.name}</span>
                    <span className="text-[11px] text-muted-foreground ml-2">
                      ({formatBillion(cost)}/Quý)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={tierInfo.variant} className="text-[10px]">
                      {tierInfo.label}
                    </Badge>
                    <span className="text-xs font-bold tabular-nums w-10 text-right">{pct}%</span>
                  </div>
                </div>

                <Slider
                  value={[pct]}
                  min={0}
                  max={150}
                  step={5}
                  aria-label={ministry.name}
                  onValueChange={([v]) => setMinistryBudget(ministry.id, v)}
                  onValueCommit={([v]) => {
                    toast.info(
                      `Ngân sách ${ministry.shortName}: ${v}% (${formatBillion(cost)}/Quý — cán cân dự kiến ${isSurplus ? '+' : ''}${formatBillion(report.balance)}).`,
                    );
                  }}
                />

                <div
                  className={cn(
                    'text-[11px] leading-snug',
                    tier === 'cut'
                      ? 'text-rose-600 dark:text-rose-400'
                      : tier === 'invest'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-muted-foreground',
                  )}
                >
                  {tier === 'cut'
                    ? ministry.cutPenaltyNote
                    : tier === 'invest'
                      ? ministry.investBonusNote
                      : ministry.description}
                </div>
                <div className="text-[10px] leading-snug text-muted-foreground">
                  Kéo tăng (+): cấp thêm nguồn lực, hỗ trợ mục tiêu của bộ nhưng thu hẹp dư địa ngân sách • Kéo giảm (-): tiết kiệm ngân khố nhưng làm giảm năng lực bộ và có thể chịu phạt cắt giảm.
                </div>
              </div>
            );
          })}
        </div>

        {report.borrowed > 0 && (
          <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300">
            <strong>Cảnh báo Vay nợ tự động:</strong> Quỹ tiền mặt hiện tại không đủ bù thâm hụt,
            cuối Quý sẽ phải phát hành thêm <strong>{formatBillion(report.borrowed)}</strong> nợ
            công (lãi vay quý hiện tại: {formatBillion(report.spending.interest)}).
          </div>
        )}
      </CardContent>
    </Card>
  );
}
