import { AlertOctagon, Flame, RotateCcw, Trophy } from 'lucide-react';
import { formatBillion } from '@/lib/format';
import { canEnterExile } from '@/engine/exile/exileInit';
import { useGameStore } from '@/store/useGameStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AuditScorecard } from './AuditScorecard';
import { LegacyScreen } from './LegacyScreen';

export function GameOverScreen() {
  const game = useGameStore((s) => s.game);
  const enableEndlessMode = useGameStore((s) => s.enableEndlessMode);
  const enterExile = useGameStore((s) => s.enterExile);
  const openSetup = useGameStore((s) => s.openSetup);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  if (!game || !game.outcome) return null;

  const isVictory = game.outcome.kind === 'victory';
  const exileEligible = canEnterExile(game);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full border-2">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            {isVictory ? (
              <Trophy className="h-6 w-6 text-emerald-600" />
            ) : (
              <AlertOctagon className="h-6 w-6 text-rose-600" />
            )}
          </div>
          <Badge variant={isVictory ? 'success' : 'destructive'} className="mx-auto">
            {isVictory ? 'THẮNG LỢI LỊCH SỬ' : 'KẾT THÚC NHIỆM KỲ'}
          </Badge>
          <CardTitle className="font-serif text-2xl">
            {game.setup.name} — Lượt {game.outcome.turn}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm text-center text-muted-foreground leading-relaxed">
            {game.outcome.summary}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded border p-2.5 text-center">
              <div className="text-muted-foreground">GDP</div>
              <div className="font-bold mt-0.5">{formatBillion(game.macro.gdp)}</div>
            </div>
            <div className="rounded border p-2.5 text-center">
              <div className="text-muted-foreground">Pháp quyền</div>
              <div className="font-bold mt-0.5">{Math.round(game.core.ruleOfLaw)}/100</div>
            </div>
            <div className="rounded border p-2.5 text-center">
              <div className="text-muted-foreground">Ổn định</div>
              <div className="font-bold mt-0.5">{Math.round(game.macro.stability)}/100</div>
            </div>
            <div className="rounded border p-2.5 text-center">
              <div className="text-muted-foreground">Tín nhiệm</div>
              <div className="font-bold mt-0.5">{game.macro.creditRating}</div>
            </div>
          </div>

          <Tabs defaultValue="legacy" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="legacy">Sách Sử 30 Năm Sau</TabsTrigger>
              <TabsTrigger value="audit">Kiểm toán Nhiệm kỳ</TabsTrigger>
            </TabsList>
            <TabsContent value="legacy" className="mt-3">
              <LegacyScreen game={game} />
            </TabsContent>
            <TabsContent value="audit" className="mt-3">
              <AuditScorecard game={game} />
            </TabsContent>
          </Tabs>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {isVictory && (
              <Button onClick={enableEndlessMode} variant="default">
                Chơi tiếp Chế độ Vô tận
              </Button>
            )}
            {exileEligible && (
              <Button
                onClick={() => enterExile()}
                variant="default"
                className="gap-1.5 bg-amber-600 hover:bg-amber-700 text-white"
              >
                <Flame className="h-4 w-4" />
                Tiếp tục với tư cách Chính phủ Lưu vong
              </Button>
            )}
            <Button onClick={openSetup} variant={isVictory || exileEligible ? 'outline' : 'default'} className="gap-1.5">
              <RotateCcw className="h-4 w-4" />
              Lập Quốc gia Mới
            </Button>
            <Button onClick={returnToTitle} variant="ghost">
              Về Màn hình chính
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
