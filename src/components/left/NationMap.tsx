import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { EEZ_SVG_PATH, REGIONS } from '@/data/regions';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { formatNumber } from '@/lib/format';
import { generateMap } from '@/engine/mapGenerator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CodexText } from '@/components/codex/CodexText';
import type { CoinPolicy } from '@/engine/warfare/types';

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

function getRegionLabelLines(name: string): string[] {
  const short = name.replace('Vùng ', '').replace('Đồng bằng ', 'ĐB ');
  const words = short.split(' ');
  if (words.length <= 2) return [short];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export function NationMap() {
  const game = useGameStore((s) => s.game);
  const handleRegionSecession = useGameStore((s) => s.handleRegionSecession);
  const warfare = useGameStore((s) => s.game?.warfare);
  const setOccupationPolicy = useGameStore((s) => s.setOccupationPolicy);
  const selectedRegionId = useUiStore((s) => s.selectedRegionId);
  const setSelectedRegionId = useUiStore((s) => s.setSelectedRegionId);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const mapSeed = game?.setup.seed ?? 0;
  const map = useMemo(() => generateMap(mapSeed), [mapSeed]);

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
            <CodexText text="[[vung_dac_quyen_kinh_te|EEZ]]" />
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="rounded-md border bg-sky-950/10 dark:bg-sky-950/30 p-2">
          <svg viewBox="0 0 370 255" className="w-full h-auto select-none overflow-visible">
            <defs>
              <linearGradient id="sea-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity=".16" />
                <stop offset="100%" stopColor="#0369a1" stopOpacity=".32" />
              </linearGradient>
              <filter id="land-shadow" x="-15%" y="-15%" width="130%" height="140%">
                <feDropShadow dx="1" dy="3" stdDeviation="2" floodColor="#0f172a" floodOpacity=".28" />
              </filter>
              <pattern id="map-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#38bdf8" strokeOpacity=".12" strokeWidth=".5" />
              </pattern>
            </defs>
            <rect width="370" height="255" fill="url(#map-grid)" />
            {/* Vùng biển & EEZ (nằm dưới lớp đất liền để bờ biển che phủ gọn mép EEZ) */}
            <path
              data-layer="eez"
              d={map.eezPath || EEZ_SVG_PATH}
              fill="url(#sea-gradient)"
              stroke="#0284c7"
              strokeWidth={1.4}
              strokeDasharray="5 4"
            />
            {map.islands.map((path, i) => <path key={`island-${i}`} d={path} fill="#94a3b8" stroke="#64748b" strokeWidth=".8" />)}

            {/* 6 vùng lãnh thổ (vẽ vùng đang chọn sau cùng để viền nổi bật không bị che) */}
            {[...map.regions]
              .sort((a, b) => {
                const aSel = activeRegion?.id === a.id ? 1 : 0;
                const bSel = activeRegion?.id === b.id ? 1 : 0;
                return aSel - bSel;
              })
              .map((def) => {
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
                    <title>
                      {region
                        ? `${region.name} — Kiểm soát ${Math.round(region.control)}% • Bất mãn ${Math.round(region.discontent)}%`
                        : def.name}
                    </title>
                    <path d={def.svgPath} fill="hsl(var(--card))" />
                    <path
                      data-region-id={def.id}
                      d={def.svgPath}
                      fill={fill}
                      fillOpacity={isSelected ? 0.85 : 0.56}
                      stroke={isSelected ? '#f59e0b' : '#334155'}
                      strokeWidth={isSelected ? 2.6 : 1.1}
                      filter="url(#land-shadow)"
                    />
                  </g>
                );
              })}
            {/* La bàn trang trí */}
            <g transform="translate(337 42)" opacity=".78" aria-hidden="true">
              <circle r="13" fill="none" stroke="#64748b" strokeWidth=".7" />
              <path d="M0 -10 L2 0 0 10 -2 0Z" fill="#0f4c81" />
              <path d="M-10 0 L0 -2 10 0 0 2Z" fill="#e2e8f0" />
              <text x="0" y="-16" textAnchor="middle" fontSize="5" fill="#334155">B</text>
            </g>
            {/* Nhãn luôn nằm trên cùng để đường viền vùng không che chữ */}
            <g className="pointer-events-none">
              <text
                x="332"
                y="144"
                textAnchor="middle"
                fill="#e0f2fe"
                stroke="rgba(15, 23, 42, 0.88)"
                strokeWidth={2.4}
                strokeLinejoin="round"
                paintOrder="stroke"
                className="text-[9px] font-semibold"
              >
                EEZ ({game.territory.waters}%)
              </text>
              {map.regions.map((def) => {
                const regionState = game.regions[def.id];
                const labelText = regionState?.shortName ?? regionState?.name ?? def.name;
                const lines = getRegionLabelLines(labelText);
                const icon = def.id === 'capitalRegion' ? '★' : def.id === 'northMountain' || def.id === 'westHighland' ? '▲' : def.id === 'eastCoast' ? '⚓' : def.id === 'goldValley' ? '◆' : '●';
                return (
                  <text
                    key={`label-${def.id}`}
                    data-region-label={def.id}
                    x={def.labelPos[0]}
                    y={def.labelPos[1]}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffffff"
                    stroke="rgba(15, 23, 42, 0.92)"
                    strokeWidth={3.1}
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    className="text-[8.5px] font-bold"
                  >
                    <tspan x={def.labelPos[0]} dy={lines.length === 1 ? '0' : '-0.35em'}>{icon} {lines[0]}</tspan>
                    {lines[1] && <tspan x={def.labelPos[0]} dy="1.05em">{lines[1]}</tspan>}
                  </text>
                );
              })}
            </g>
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
            {(activeRegion.description ?? activeMeta?.role) && (
              <div className="text-[11px] text-muted-foreground">
                {activeRegion.description ?? activeMeta?.role}
              </div>
            )}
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
        {(warfare?.occupiedRegions.length ?? 0) > 0 && (
          <div className="space-y-2 border-t pt-3">
            <h3 className="text-xs font-semibold">Quản trị vùng chiếm đóng</h3>
            {warfare!.occupiedRegions.map((occupied) => {
              const region = game.regions[occupied.regionId];
              const name = region?.name ?? occupied.regionId;
              return (
                <div key={occupied.regionId} className="rounded-md border bg-muted/30 p-2.5 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{name}</span><Badge variant={occupied.insurgency >= 50 ? 'destructive' : 'outline'}>Nổi dậy: {occupied.insurgency}%</Badge></div>
                  <div className="text-muted-foreground">Đồn trú: {formatNumber(occupied.garrison)} · Dân số: {formatNumber(occupied.population)}</div>
                  <div className="flex gap-2">
                    {([{ id: 'heartsAndMinds', label: 'Chinh phục lòng dân' }, { id: 'hardSuppression', label: 'Trấn áp cứng rắn' }] as Array<{ id: CoinPolicy; label: string }>).map((choice) => (
                      <Button key={choice.id} size="sm" className="h-7 flex-1 text-[10px]" variant={occupied.policy === choice.id ? 'default' : 'outline'} onClick={() => { const res = setOccupationPolicy(occupied.regionId, choice.id); if (!res.ok) toast.error(res.error ?? 'Không thể đổi chính sách chiếm đóng.'); else toast.success(`Đã áp dụng chính sách: ${choice.label}.`); }}>{choice.label}</Button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
