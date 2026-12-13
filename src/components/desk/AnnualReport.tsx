import { Award, TrendingUp } from 'lucide-react';
import { formatBillion } from '@/lib/format';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function AnnualReport() {
  const game = useGameStore((s) => s.game);
  const annualReportTurn = useUiStore((s) => s.annualReportTurn);
  const closeAnnualReport = useUiStore((s) => s.closeAnnualReport);

  if (!game || annualReportTurn === null) return null;

  const report = game.economy.lastReport;
  const debtRatio = game.macro.gdp > 0 ? Math.round((game.macro.publicDebt / game.macro.gdp) * 100) : 0;

  return (
    <Dialog open={annualReportTurn !== null} onOpenChange={(open) => !open && closeAnnualReport()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Báo cáo Quyết toán Thường niên — Năm {annualReportTurn}
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            Tổng kết hiệu quả điều hành kinh tế vĩ mô, tài khóa và năng lực trả nợ cuối Quý 4.
          </p>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-md border p-3">
            <div className="text-muted-foreground">GDP Quốc gia</div>
            <div className="text-base font-bold mt-0.5">{formatBillion(game.macro.gdp)}</div>
            <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-0.5">
              <TrendingUp className="h-3 w-3" />
              Tăng trưởng {game.macro.gdpGrowth}%/năm
            </div>
          </div>

          <div className="rounded-md border p-3">
            <div className="text-muted-foreground">Xếp hạng Tín nhiệm</div>
            <div className="text-base font-bold mt-0.5 flex items-center gap-2">
              {game.macro.creditRating}
              <Badge variant="outline" className="text-[10px]">
                Nợ/GDP: {debtRatio}%
              </Badge>
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Nợ công: {formatBillion(game.macro.publicDebt)}
            </div>
          </div>

          <div className="rounded-md border p-3">
            <div className="text-muted-foreground">Lạm phát &amp; Tham nhũng</div>
            <div className="font-bold mt-0.5">
              Lạm phát {game.macro.inflation}% • Tham nhũng {game.macro.corruption}%
            </div>
          </div>

          <div className="rounded-md border p-3">
            <div className="text-muted-foreground">Cân đối Quý 4 vừa qua</div>
            <div className="font-bold mt-0.5">
              {report
                ? `${report.balance >= 0 ? '+' : ''}${formatBillion(report.balance)}`
                : 'Chưa có dữ liệu'}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button onClick={closeAnnualReport}>Tiếp tục nhiệm kỳ mới</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
