import { useState } from 'react';
import { toast } from 'sonner';
import { EEZ_SVG_PATH, REGIONS } from '@/data/regions';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { formatNumber } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CodexText } from '@/components/codex/CodexText';

function getRegionFill(control: number, discontent: number, insurgency: number): string {
  if (control <= 0) return '#475569';
  if (discontent >= 65 || insurgency >= 25 || control < 50) return '#ef4444';
  if (discontent >= 35 || control < 72) return '#eab308';
  return '#16a34a';
}

const AUTONOMY_LABELS = {
  none: 'Trực thuộc Trung ương',
  devolved: 'Tự quản Phi tập trung',
  autonomous: 'Bang / Vùng Tự trị',
};

export function NationMap() {
  const game = useGameStore((s) => s.game);
  const handleRegionSecession = useGameStore((s) => s.handleRegionSecession);
  const selectedRegionId = useUiStore((s) => s.selectedRegionId);
  const setSelectedRegionId = useUiStore((s) => s.setSelectedRegionId);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (!game) return null;

  const activeId = hoveredId ?? selectedRegionId;
  const activeRegion = game.regions[activeId] ?? Object.values(game.regions)[0];
  const activeMeta = REGIONS.find((r) => r.id === activeRegion?.id);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-serif">Bản đồ Lãnh thổ &amp; Vùng biển</CardTitle>
          <span className="text-[11px] text-muted-foreground">
            <CodexText text="[[unclos_1982|EEZ]]" />
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="rounded-md border bg-sky-950/10 dark:bg-sky-950/30 p-2">
          <svg viewBox="0 0 370 255" className="w-full h-auto select-none">
            {/* Vùng biển & EEZ */}
            <path
              d={EEZ_SVG_PATH}
              fill="#0ea5e9"
              fillOpacity={0.16}
              stroke="#0284c7"
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
            <text
              x="306"
              y="148"
              textAnchor="middle"
              className="fill-sky-700 dark:fill-sky-300 text-[9px] font-semibold"
            >
              EEZ ({game.territory.waters}%)
            </text>

            {/* 6 vùng lãnh thổ */}
            {REGIONS.map((def) => {
              const region = game.regions[def.id];
              const fill = region
                ? getRegionFill(region.control, region.discontent, region.insurgency)
                : '#16a34a';
              const isSelected = activeRegion?.id === def.id;

              return (
                <g
                  key={def.id}
                  className="cursor-pointer transition-opacity"
                  onMouseEnter={() => setHoveredId(def.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedRegionId(def.id)}
                >
                  <path
                    d={def.svgPath}
                    fill={fill}
                    fillOpacity={isSelected ? 0.78 : 0.56}
                    stroke={isSelected ? '#0f172a' : '#334155'}
                    strokeWidth={isSelected ? 2.2 : 1.1}
                  />
                  <text
                    x={def.labelPos[0]}
                    y={def.labelPos[1]}
                    textAnchor="middle"
                    className="fill-slate-950 dark:fill-slate-100 text-[8.5px] font-semibold pointer-events-none"
                  >
                    {def.name.replace('Vùng ', '').replace('Đồng bằng ', 'ĐB ')}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {activeRegion && (
          <div className="rounded-md border bg-muted/40 p-2.5 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold">{activeRegion.name}</span>
              {activeRegion.hasIdentity && (
                <Badge variant="warning" className="text-[10px]">
                  Vùng bản sắc
                </Badge>
              )}
            </div>
            {activeMeta && <div className="text-[11px] text-muted-foreground">{activeMeta.role}</div>}
            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
              <div>
                <div className="text-muted-foreground">Kiểm soát</div>
                <div className="font-semibold">{activeRegion.control}%</div>
              </div>
              <div>
                <div className="text-muted-foreground">Bất mãn</div>
                <div className="font-semibold">{activeRegion.discontent}%</div>
              </div>
              <div>
                <div className="text-muted-foreground">Dân số</div>
                <div className="font-semibold">{formatNumber(activeRegion.population)}k</div>
              </div>
            </div>
            <div className="text-[11px] text-muted-foreground">
              Quy chế: <span className="text-foreground">{AUTONOMY_LABELS[activeRegion.autonomy]}</span>
              {activeRegion.insurgency > 0 && (
                <span className="ml-2 text-red-600 font-semibold">
                  • Nổi dậy: {activeRegion.insurgency}%
                </span>
              )}
            </div>
            {(activeRegion.discontent >= 55 || activeRegion.insurgency > 0) && activeRegion.control > 0 && (
              <div className="pt-1.5 border-t space-y-1.5">
                <div className="text-[10px] font-semibold text-red-600">
                  Xử lý bất ổn / nguy cơ ly khai:
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-6 px-1.5 text-[10px]"
                    onClick={() => {
                      const res = handleRegionSecession(activeRegion.id, 'crackdown');
                      if (!res.ok) toast.error(res.error);
                      else toast.warning(`Đã điều quân trấn áp ${activeRegion.name}.`);
                    }}
                  >
                    Đàn áp
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 px-1.5 text-[10px]"
                    onClick={() => {
                      const res = handleRegionSecession(activeRegion.id, 'autonomy');
                      if (!res.ok) toast.error(res.error);
                      else toast.success(`Đã trao tự trị cho ${activeRegion.name}.`);
                    }}
                  >
                    Tự trị
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-6 px-1.5 text-[10px]"
                    onClick={() => {
                      const res = handleRegionSecession(activeRegion.id, 'referendum');
                      if (!res.ok) toast.error(res.error);
                      else if (res.seceded) toast.error(`${activeRegion.name} đã bỏ phiếu tách!`);
                      else toast.success(`${activeRegion.name} bỏ phiếu ở lại!`);
                    }}
                  >
                    Trưng cầu
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
