import { useMemo } from 'react';
import { Crown, Handshake } from 'lucide-react';
import { toast } from 'sonner';
import { ELECTORAL_SYSTEM_MAP, PARTY_IDEOLOGY_LABELS } from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SeatPoint {
  x: number;
  y: number;
  color: string;
  partyName: string;
  lit: boolean;
}

export function ParliamentChart() {
  const game = useGameStore((s) => s.game);
  const negotiateCoalition = useGameStore((s) => s.negotiateCoalition);

  const activeBill = useMemo(
    () =>
      game?.legislature.bills.find(
        (b) => b.stage === 'parliament' || b.stage === 'preReview',
      ) ?? null,
    [game],
  );

  const seats = useMemo<SeatPoint[]>(() => {
    if (!game) return [];
    const { parties, totalSeats } = game.legislature.parliament;

    // Sinh danh sách 100 ghế sắp xếp từ trái (đảng cầm quyền/liên minh) sang phải (đối lập)
    const orderedParties = [...parties].sort((a, b) => {
      if (a.isPlayer !== b.isPlayer) return a.isPlayer ? -1 : 1;
      if (a.inGovernment !== b.inGovernment) return a.inGovernment ? -1 : 1;
      return b.seats - a.seats;
    });

    const flatColors: { color: string; partyName: string }[] = [];
    for (const p of orderedParties) {
      for (let i = 0; i < p.seats; i++) {
        flatColors.push({ color: p.color, partyName: p.name });
      }
    }
    while (flatColors.length < totalSeats) {
      flatColors.push({ color: '#64748b', partyName: 'Độc lập' });
    }

    const rowCounts = [12, 16, 20, 24, 28];
    const radii = [38, 52, 66, 80, 94];
    const points: { x: number; y: number; angle: number }[] = [];

    rowCounts.forEach((count, rowIdx) => {
      const r = radii[rowIdx];
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const angle = Math.PI - t * Math.PI; // Từ trái (π) sang phải (0)
        points.push({
          x: 110 + r * Math.cos(angle),
          y: 108 - r * Math.sin(angle),
          angle,
        });
      }
    });

    // Sắp theo góc từ trái sang phải để các ghế tô liền khối theo đảng
    points.sort((a, b) => b.angle - a.angle);

    const litCount = activeBill
      ? activeBill.projectedSupport
      : orderedParties.filter((p) => p.inGovernment).reduce((acc, p) => acc + p.seats, 0);

    return points.slice(0, totalSeats).map((pt, idx) => ({
      x: pt.x,
      y: pt.y,
      color: flatColors[idx]?.color ?? '#64748b',
      partyName: flatColors[idx]?.partyName ?? 'Độc lập',
      lit: idx < litCount,
    }));
  }, [game, activeBill]);

  if (!game) return null;

  const { parliament } = game.legislature;
  const coalitionSeats = parliament.parties
    .filter((p) => p.inGovernment)
    .reduce((acc, p) => acc + p.seats, 0);

  const handleInvite = (partyId: string) => {
    const res = negotiateCoalition(partyId);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success('Đã kết nạp đối tác vào liên minh cầm quyền.');
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-serif">Quốc hội ({parliament.totalSeats} ghế)</CardTitle>
          <Badge variant="outline" className="text-[10px]">
            {ELECTORAL_SYSTEM_MAP[game.setup.electoralSystem].shortName}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5">
        <div className="relative rounded-md border bg-muted/25 p-2">
          <svg viewBox="0 0 220 118" className="w-full h-auto" aria-label="Biểu đồ ghế Quốc hội">
            {seats.map((s, idx) => (
              <circle
                key={idx}
                cx={s.x}
                cy={s.y}
                r={3.2}
                fill={s.color}
                opacity={s.lit ? 1 : 0.25}
                stroke={s.lit && activeBill ? '#facc15' : 'none'}
                strokeWidth={s.lit && activeBill ? 0.9 : 0}
              >
                <title>{s.partyName}</title>
              </circle>
            ))}
            <text
              x="110"
              y="102"
              textAnchor="middle"
              className="fill-foreground text-[13px] font-bold font-serif"
            >
              {activeBill ? `${activeBill.projectedSupport}/${parliament.majorityThreshold}` : `${coalitionSeats}/${parliament.majorityThreshold}`}
            </text>
            <text
              x="110"
              y="113"
              textAnchor="middle"
              className="fill-muted-foreground text-[7px]"
            >
              {activeBill ? 'Dự kiến thông qua dự luật' : 'Ghế Liên minh / Quá bán'}
            </text>
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
          <span className="text-muted-foreground">
            {game.calendar.turnsUntilElection !== null
              ? `Bầu cử sau: ${game.calendar.turnsUntilElection} Quý`
              : 'Không tổ chức bầu cử'}
          </span>
          {parliament.cohabitation && (
            <Badge variant="warning" className="text-[10px]">
              Sống chung (Cohabitation)
            </Badge>
          )}
        </div>

        <div className="space-y-1.5">
          {parliament.parties.map((party) => {
            const isKingmaker =
              !party.isPlayer && !party.inGovernment && party.seats >= 5 && party.seats <= 18;
            return (
              <div
                key={party.id}
                className="flex items-center justify-between gap-1.5 rounded border px-2 py-1 text-[11px]"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: party.color }}
                  />
                  <span className="font-medium truncate">{party.name}</span>
                  {party.inGovernment && (
                    <Crown className="h-3 w-3 text-amber-500 shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] text-muted-foreground">
                    {PARTY_IDEOLOGY_LABELS[party.ideology]}
                  </span>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    {party.seats}
                  </Badge>
                  {isKingmaker && game.setup.electoralSystem !== 'none' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-5 px-1.5 text-[10px]"
                      onClick={() => handleInvite(party.id)}
                      title="Mời vào liên minh (10 PC)"
                    >
                      <Handshake className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
