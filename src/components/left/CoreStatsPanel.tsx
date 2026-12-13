import { BALANCE } from '@/data/balance';
import { useGameStore } from '@/store/useGameStore';
import { selectFiscalHealth } from '@/store/selectors';
import { usePreviewImpact } from '@/hooks/usePreviewImpact';
import { formatBillion } from '@/lib/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatBar } from './StatBar';

export function CoreStatsPanel() {
  const game = useGameStore((s) => s.game);
  const { coreDeltas } = usePreviewImpact();
  if (!game) return null;

  const prev = game.history.length > 1 ? game.history[game.history.length - 2] : null;
  const fiscalHealth = selectFiscalHealth(game);
  const lowIntel = game.resources.intelAccuracy < BALANCE.INTEL_ACCURACY_THRESHOLD;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-serif">5 Chỉ số Cốt lõi</CardTitle>
          {lowIntel && (
            <Badge variant="warning" className="text-[10px]">
              Số liệu ước lượng (~)
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <StatBar
          label="Lòng dân & Khế ước"
          value={game.core.population}
          delta={prev ? game.core.population - prev.core.population : 0}
          previewDelta={coreDeltas.population}
          approx={lowIntel}
          subtitle={`Công dân: ${game.population.citizens.satisfaction}% hài lòng`}
        />
        <StatBar
          label="Toàn vẹn Lãnh thổ"
          value={game.core.territory}
          delta={prev ? game.core.territory - prev.core.territory : 0}
          previewDelta={coreDeltas.territory}
          subtitle={`Đất ${game.territory.land}% • Biển ${game.territory.waters}% • Trời ${game.territory.airspace}%`}
        />
        <StatBar
          label="Tính hợp pháp & Pháp quyền"
          value={game.core.ruleOfLaw}
          delta={prev ? game.core.ruleOfLaw - prev.core.ruleOfLaw : 0}
          previewDelta={coreDeltas.ruleOfLaw}
        />
        <StatBar
          label="Vị thế Quốc tế"
          value={game.core.diplomacy}
          delta={prev ? game.core.diplomacy - prev.core.diplomacy : 0}
          previewDelta={coreDeltas.diplomacy}
          subtitle={`Công nhận: ${game.diplomacy.recognitionLevel}`}
        />
        <StatBar
          label="Sức khỏe Tài khóa"
          value={fiscalHealth}
          previewDelta={coreDeltas.fiscalHealth}
          subtitle={`Quỹ hiện có: ${formatBillion(game.resources.treasury)}`}
        />
      </CardContent>
    </Card>
  );
}
