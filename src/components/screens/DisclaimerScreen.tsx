import { useEffect, useState } from 'react';
import { ArrowRight, Clock, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const DISCLAIMER_WAIT_SECONDS = 5;

const GRID_SVG = `data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3cdefs%3e%3cpattern id='grid' width='40' height='40' patternType='userSpaceOnUse'%3e%3cpath stroke='%230f172a' stroke-opacity='0.045' stroke-width='1' d='M 40 0 L 0 0 0 40'/%3e%3c/pattern%3e%3c/defs%3e%3crect width='100%25' height='100%25' fill='url(%23grid)'/%3e%3c/svg%3e`;

interface DisclaimerScreenProps {
  onAccept: () => void;
  waitSeconds?: number;
}

export function DisclaimerScreen({
  onAccept,
  waitSeconds = DISCLAIMER_WAIT_SECONDS,
}: DisclaimerScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState(waitSeconds);

  useEffect(() => {
    setSecondsLeft(waitSeconds);
  }, [waitSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const isReady = secondsLeft <= 0;
  const elapsedPercent =
    waitSeconds > 0 ? Math.min(100, Math.round(((waitSeconds - secondsLeft) / waitSeconds) * 100)) : 100;

  return (
    <div className="min-h-screen relative bg-background px-4 py-10 flex flex-col items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{ backgroundImage: `url(${GRID_SVG})` }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl">
        <Card className="border-2 border-dossier-border bg-dossier shadow-md rounded-xl relative overflow-hidden">
          <div className="absolute inset-0 border border-black/10 pointer-events-none" aria-hidden="true" />
          <div className="absolute inset-0 border-2 border-white/20 pointer-events-none" aria-hidden="true" />

          <CardHeader className="border-b border-dossier-border/70 pb-4 text-center space-y-3">
            <div className="flex justify-center">
              <Badge variant="outline" className="px-3 py-1 text-xs uppercase tracking-widest gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5" />
                Thông báo Trước khi Bắt đầu
              </Badge>
            </div>
            <CardTitle className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Tuyên bố Mô phỏng &amp; Miễn trừ Trách nhiệm
            </CardTitle>
          </CardHeader>

          <CardContent className="pt-6 space-y-4 text-sm sm:text-base text-foreground/90 leading-relaxed">
            <p>
              Mọi nội dung, nhân vật, tổ chức, thể chế, sự kiện và số liệu xuất hiện trong trò chơi{' '}
              <strong className="font-serif font-semibold text-foreground">QUỐC THƯ</strong> đều là sản phẩm{' '}
              <strong className="font-semibold text-foreground">mô phỏng hư cấu</strong>, được xây dựng thuần túy
              phục vụ mục đích <strong className="font-semibold text-foreground">giải trí</strong>.
            </p>
            <p className="text-muted-foreground">
              Trò chơi không đại diện, không phản ánh, không ám chỉ và không có bất kỳ mối liên hệ nào với
              cá nhân, tổ chức, quốc gia hay sự kiện có thật nào trong quá khứ hoặc hiện tại. Mọi sự trùng hợp
              (nếu có) đều hoàn toàn ngẫu nhiên.
            </p>

            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {isReady
                    ? 'Đã sẵn sàng tiếp tục'
                    : `Vui lòng đợi ${secondsLeft} giây trước khi vào trò chơi...`}
                </span>
                <span className="tabular-nums font-medium">{elapsedPercent}%</span>
              </div>
              <div
                className="h-1.5 w-full rounded-full bg-muted overflow-hidden"
                role="progressbar"
                aria-valuenow={elapsedPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Thời gian chờ xác nhận tuyên bố"
              >
                <div
                  className="h-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${elapsedPercent}%` }}
                />
              </div>
            </div>
          </CardContent>

          <div className="p-4 border-t border-dossier-border/70 pt-4 flex justify-center">
            <Button
              type="button"
              size="lg"
              disabled={!isReady}
              onClick={onAccept}
              className="w-full sm:w-auto min-w-[260px] font-medium"
            >
              {isReady ? (
                <>
                  Tôi đã hiểu — Tiếp tục
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              ) : (
                `Vui lòng đợi (${secondsLeft}s)`
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
