import {
  AlertTriangle,
  ArrowRight,
  Flame,
  Globe2,
  Network,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { getQuarterLabel } from '@/engine/core/calendar';
import { useGameStore } from '@/store/useGameStore';
import { EventCard } from '@/components/desk/EventCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ExileAllocationPanel } from './ExileAllocationPanel';
import { RestorationDialog } from './RestorationDialog';

export function ExileDashboard() {
  const game = useGameStore((s) => s.game);
  const endTurn = useGameStore((s) => s.endTurn);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  if (!game || !game.exile) return null;
  const ex = game.exile;

  return (
    <div className="min-h-screen bg-background pb-10">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur px-4 py-3">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Badge variant="outline" className="border-amber-600/60 text-amber-600 dark:text-amber-400">
              CHÍNH PHỦ LƯU VONG
            </Badge>
            <h1 className="font-serif text-lg sm:text-xl font-bold">
              {game.setup.name} — Trung tâm Hải ngoại
            </h1>
            <span className="text-xs text-muted-foreground hidden sm:inline">
              • {getQuarterLabel(game.calendar)} (Quý lưu vong #{ex.turnsInExile + 1})
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <RestorationDialog exile={ex} />
            <Button onClick={() => endTurn()} className="gap-1.5">
              Kết thúc Quý Lưu vong
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={returnToTitle} className="gap-1">
              <RotateCcw className="h-3.5 w-3.5" />
              Thoát
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 sm:px-5 py-5 space-y-5">
        {/* 4 Chỉ số Lưu vong */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Card>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5 font-medium">
                  <Wallet className="h-4 w-4 text-emerald-600" />
                  Quỹ Lưu vong
                </span>
                <span className="font-mono font-bold text-foreground">
                  {ex.exileFund.toFixed(1)} tỷ
                </span>
              </div>
              <Progress value={Math.min(100, ex.exileFund * 4)} className="h-2" />
              <p className="text-[11px] text-muted-foreground">
                Nếu Quỹ = 0 và Mạng lưới &lt; 10% sẽ phá sản hoàn toàn.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5 font-medium">
                  <Globe2 className="h-4 w-4 text-blue-600" />
                  Tính Chính danh Quốc tế
                </span>
                <span className="font-mono font-bold text-foreground">
                  {ex.legitimacy.toFixed(1)}%
                </span>
              </div>
              <Progress value={ex.legitimacy} className="h-2" />
              <p className="text-[11px] text-muted-foreground">
                Tự giảm -2%/quý. Về 0% sẽ mất ghế HĐLQG & Game Over.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5 font-medium">
                  <Network className="h-4 w-4 text-amber-600" />
                  Mạng lưới Ngầm Nội địa
                </span>
                <span className="font-mono font-bold text-foreground">
                  {ex.network.toFixed(1)}%
                </span>
              </div>
              <Progress value={ex.network} className="h-2" />
              <p className="text-[11px] text-muted-foreground">
                Ngưỡng Chuyển giao Ôn hòa: ≥ 75% (cùng Bất ổn ≥ 85%).
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5 font-medium">
                  <Flame className="h-4 w-4 text-rose-600" />
                  Bất ổn Chính quyền Thực tế
                </span>
                <span className="font-mono font-bold text-foreground">
                  {ex.enemyInstability.toFixed(1)}%
                </span>
              </div>
              <Progress value={ex.enemyInstability} className="h-2" />
              <p className="text-[11px] text-muted-foreground">
                Ngưỡng Can thiệp Tái lập: ≥ 90% (cần Quỹ ≥ 5.0 tỷ).
              </p>
            </CardContent>
          </Card>
        </section>

        {ex.legitimacy <= 20 && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs flex items-center gap-2 text-rose-700 dark:text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Cảnh báo: Tính Chính danh Quốc tế đang ở mức nguy kịch! Hãy tăng chi Ngoại giao để giữ ghế HĐLQG.
          </div>
        )}

        {/* Nội dung chính: Phân bổ mặt trận & Sự kiện lưu vong */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4">
            <ExileAllocationPanel
              exileFund={ex.exileFund}
              legitimacy={ex.legitimacy}
              network={ex.network}
              enemyInstability={ex.enemyInstability}
              allocations={ex.allocations}
            />

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="font-serif text-sm">Nhật ký Phân tích & Đối ngoại Lưu vong</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 max-h-56 overflow-y-auto text-xs">
                {game.log.slice(0, 8).map((entry, idx) => (
                  <div key={idx} className="rounded border bg-muted/30 px-2.5 py-1.5">
                    <span className="text-[10px] font-mono text-muted-foreground mr-1.5">
                      [Q{entry.turn}]
                    </span>
                    {entry.text}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif text-lg font-bold">
              Hồ sơ Chiến lược & Ngoại giao Hải ngoại ({game.events.hand.length})
            </h2>
            {game.events.hand.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center text-sm text-muted-foreground">
                  Đã xử lý xong toàn bộ hồ sơ chiến lược quý này. Nhấn &ldquo;Kết thúc Quý Lưu vong&rdquo; để tiến sang quý tiếp theo.
                </CardContent>
              </Card>
            ) : (
              <EventCard />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
