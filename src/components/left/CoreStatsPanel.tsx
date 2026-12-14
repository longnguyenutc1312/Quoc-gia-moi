import type { RecognitionLevel } from '@/types';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { selectFiscalHealth } from '@/store/selectors';
import { perceive } from '@/engine/perception';
import { usePreviewImpact } from '@/hooks/usePreviewImpact';
import { formatBillion } from '@/lib/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatBar } from './StatBar';

const RECOGNITION_LABELS: Record<RecognitionLevel, string> = {
  deJure: 'Chính thức (De jure)',
  deFacto: 'Thực tế (De facto)',
  adHoc: 'Tạm thời (Ad hoc)',
  unrecognized: 'Chưa công nhận',
};

export function CoreStatsPanel() {
  const game = useGameStore((s) => s.game);
  const isPreviewActive = useUiStore((s) => s.hoveredOptionEffects !== null);
  const { coreDeltas } = usePreviewImpact();
  if (!game) return null;

  const prev = game.history.length > 1 ? game.history[game.history.length - 2] : null;
  const fiscalHealth = selectFiscalHealth(game);
  const perceived = perceive(game);
  const lowIntel = perceived.isNoisy;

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
          value={perceived.core.population}
          delta={prev ? perceived.core.population - prev.core.population : 0}
          previewDelta={coreDeltas.population}
          isPreviewActive={isPreviewActive}
          approx={lowIntel}
          subtitle={`Công dân: ${game.population.citizens.satisfaction}% hài lòng`}
        />
        <StatBar
          label="Toàn vẹn Lãnh thổ"
          value={perceived.core.territory}
          delta={prev ? perceived.core.territory - prev.core.territory : 0}
          previewDelta={coreDeltas.territory}
          isPreviewActive={isPreviewActive}
          approx={lowIntel}
          subtitle={`Đất ${game.territory.land}% • Biển ${game.territory.waters}% • Trời ${game.territory.airspace}%`}
        />
        <StatBar
          label="Tính hợp pháp & Pháp quyền"
          value={perceived.core.ruleOfLaw}
          delta={prev ? perceived.core.ruleOfLaw - prev.core.ruleOfLaw : 0}
          previewDelta={coreDeltas.ruleOfLaw}
          isPreviewActive={isPreviewActive}
          approx={lowIntel}
        />
        <StatBar
          label="Vị thế Quốc tế"
          value={perceived.core.diplomacy}
          delta={prev ? perceived.core.diplomacy - prev.core.diplomacy : 0}
          previewDelta={coreDeltas.diplomacy}
          isPreviewActive={isPreviewActive}
          approx={lowIntel}
          subtitle={`Công nhận: ${RECOGNITION_LABELS[game.diplomacy.recognitionLevel]}`}
        />
        <StatBar
          label="Sức khỏe Tài khóa"
          value={fiscalHealth}
          previewDelta={coreDeltas.fiscalHealth}
          isPreviewActive={isPreviewActive}
          subtitle={`Quỹ hiện có: ${formatBillion(game.resources.treasury)}`}
        />
      </CardContent>
    </Card>
  );
}
