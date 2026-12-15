import type { ExileAllocations } from '@/types';
import { useGameStore } from '@/store/useGameStore';
import { round2 } from '@/engine/core/math';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';

interface ExileAllocationPanelProps {
  exileFund: number;
  legitimacy: number;
  network: number;
  enemyInstability: number;
  allocations: ExileAllocations;
}

const FRONTS: {
  key: keyof ExileAllocations;
  label: string;
  hint: string;
}[] = [
  {
    key: 'diplomacy',
    label: 'Ngoại giao & Pháp lý (Giữ ghế HĐLQG)',
    hint: '+4.0 Chính danh / tỷ USD • Bảo vệ tư cách De jure',
  },
  {
    key: 'media',
    label: 'Truyền thông Đối ngoại & Kênh Thông tin Độc lập',
    hint: '+1.5 Chính danh & +3.0 Mạng lưới / tỷ USD',
  },
  {
    key: 'sabotage',
    label: 'Phá hoại Kinh tế & Đình công ngầm',
    hint: '+2.0 Mạng lưới & khuếch đại Bất ổn Địch',
  },
  {
    key: 'rebel',
    label: 'Kháng chiến Vũ trang (Rủi ro cao)',
    hint: 'Gây Bất ổn Địch mạnh nhưng -5.0 Chính danh / tỷ USD',
  },
];

export function ExileAllocationPanel({
  exileFund,
  legitimacy,
  network,
  enemyInstability,
  allocations,
}: ExileAllocationPanelProps) {
  const setExileAllocation = useGameStore((s) => s.setExileAllocation);

  const totalSpent = round2(
    allocations.diplomacy + allocations.media + allocations.sabotage + allocations.rebel,
  );
  const income = round2(0.05 * network + 0.03 * legitimacy);
  const projLegit = round2(
    -2.0 + 4.0 * allocations.diplomacy + 1.5 * allocations.media - 5.0 * allocations.rebel,
  );
  const projNet = round2(
    3.0 * allocations.media + 2.0 * allocations.sabotage - 0.05 * (100 - enemyInstability),
  );
  const projInstab = round2(
    0.04 * network * (allocations.sabotage + allocations.rebel) + 0.03 * legitimacy - 1.5,
  );

  const maxPerSlider = Math.max(2, Math.min(10, round2(exileFund)));

  return (
    <Card className="border-amber-700/40 bg-card">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="font-serif text-base">
            Phân bổ Quỹ 4 Mặt trận Lưu vong
          </CardTitle>
          <span className="text-xs font-mono text-muted-foreground">
            Chi: <strong className="text-foreground">{totalSpent}</strong> /{' '}
            {round2(exileFund)} tỷ (Thu dự kiến +{income} tỷ/quý)
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {FRONTS.map((front) => {
          const val = allocations[front.key];
          return (
            <div key={front.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold">{front.label}</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {val.toFixed(1)} tỷ
                </span>
              </div>
              <Slider
                value={[val]}
                min={0}
                max={maxPerSlider}
                step={0.5}
                onValueChange={([v]) => setExileAllocation({ [front.key]: v })}
              />
              <p className="text-[11px] text-muted-foreground">{front.hint}</p>
            </div>
          );
        })}

        <div className="grid grid-cols-3 gap-2 rounded-md border bg-muted/40 p-2.5 text-center text-xs">
          <div>
            <div className="text-[10px] text-muted-foreground">Dự báo Chính danh</div>
            <div className={projLegit >= 0 ? 'font-bold text-emerald-600' : 'font-bold text-rose-600'}>
              {projLegit >= 0 ? `+${projLegit}` : projLegit}%
            </div>
          </div>
          <div>
            <div className="text-[10px] text-muted-foreground">Dự báo Mạng lưới</div>
            <div className={projNet >= 0 ? 'font-bold text-emerald-600' : 'font-bold text-rose-600'}>
              {projNet >= 0 ? `+${projNet}` : projNet}%
            </div>
          </div>
          <div>
            <div className="text-[10px] text-muted-foreground">Dự báo Bất ổn Địch</div>
            <div className={projInstab >= 0 ? 'font-bold text-amber-600' : 'font-bold text-muted-foreground'}>
              {projInstab >= 0 ? `+${projInstab}` : projInstab}%
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
