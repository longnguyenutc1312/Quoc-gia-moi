import { useEffect } from 'react';
import { Award, Infinity as InfinityIcon, RotateCcw } from 'lucide-react';
import { buildLegacyRecord } from '@/engine/legacy/archetypes';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { playSuccessChime, playUiClick } from '@/lib/sound';
import { formatBillion } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NationDioramaCanvas } from '@/components/pixel/NationDioramaCanvas';
import { AuditScorecard } from './AuditScorecard';
import { LegacyScreen } from './LegacyScreen';

export function VictoryScreen() {
  const game = useGameStore((s) => s.game);
  const enableEndlessMode = useGameStore((s) => s.enableEndlessMode);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);
  const sfxVolume = useUiStore((s) => s.sfxVolume);

  useEffect(() => {
    if (game?.outcome?.kind === 'victory' && sfxEnabled) {
      playSuccessChime(sfxVolume);
    }
  }, [game?.outcome?.kind, sfxEnabled, sfxVolume]);

  if (!game || !game.outcome || game.outcome.kind !== 'victory') return null;

  const titleByGoal: Record<string, string> = {
    greatReformer: 'NHÀ CẢI CÁCH VĨ ĐẠI',
    hegemon: 'BÁ CHỦ QUYỀN LỰC',
    survival: 'KIẾN TẠO QUỐC GIA ĐỘC LẬP',
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="max-w-2xl w-full border-2 border-emerald-600/40 shadow-xl">
        <CardHeader className="text-center space-y-2 pb-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-400">
            <Award className="h-6 w-6" />
          </div>
          <Badge variant="success" className="mx-auto w-fit">
            CHIẾN THẮNG — NĂM {game.calendar.year}, QUÝ {game.calendar.quarter}
          </Badge>
          <CardTitle className="font-serif text-2xl">
            {titleByGoal[game.outcome.reason] ?? 'HOÀN THÀNH NHIỆM KỲ'}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm text-center text-muted-foreground">{game.outcome.summary}</p>

          <NationDioramaCanvas
            game={game}
            legacyRecord={game.legacy ?? buildLegacyRecord(game)}
            showExportActions
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded border bg-muted/30 p-2.5 text-center">
              <div className="text-[10px] text-muted-foreground">Lòng dân</div>
              <div className="font-bold text-sm">{Math.round(game.core.population)}%</div>
            </div>
            <div className="rounded border bg-muted/30 p-2.5 text-center">
              <div className="text-[10px] text-muted-foreground">Pháp quyền</div>
              <div className="font-bold text-sm">{Math.round(game.core.ruleOfLaw)}%</div>
            </div>
            <div className="rounded border bg-muted/30 p-2.5 text-center">
              <div className="text-[10px] text-muted-foreground">GDP</div>
              <div className="font-bold text-sm">{formatBillion(game.macro.gdp)}</div>
            </div>
            <div className="rounded border bg-muted/30 p-2.5 text-center">
              <div className="text-[10px] text-muted-foreground">Tín nhiệm</div>
              <div className="font-bold text-sm">{game.macro.creditRating}</div>
            </div>
          </div>

          <Tabs defaultValue="legacy" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="legacy">Sách Sử 30 Năm Sau</TabsTrigger>
              <TabsTrigger value="audit">Kiểm toán Nhiệm kỳ</TabsTrigger>
            </TabsList>
            <TabsContent value="legacy" className="mt-3">
              <LegacyScreen game={game} hideDiorama />
            </TabsContent>
            <TabsContent value="audit" className="mt-3">
              <AuditScorecard game={game} />
            </TabsContent>
          </Tabs>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button
              onClick={() => {
                if (sfxEnabled) playUiClick(sfxVolume);
                enableEndlessMode();
              }}
              className="gap-1.5"
            >
              <InfinityIcon className="h-4 w-4" />
              Tiếp tục cầm quyền
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (sfxEnabled) playUiClick(sfxVolume);
                returnToTitle();
              }}
              className="gap-1.5"
            >
              <RotateCcw className="h-4 w-4" />
              Về Màn hình chính
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
