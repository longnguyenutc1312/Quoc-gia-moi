import { Scale, ShieldAlert, UserPlus, Gavel } from 'lucide-react';
import { toast } from 'sonner';
import { CONSTITUTIONAL_REVIEW_MAP } from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { selectDerivedModifiers } from '@/store/selectors';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function CourtPanel() {
  const game = useGameStore((s) => s.game);
  const packCourt = useGameStore((s) => s.packCourt);
  const useLawfare = useGameStore((s) => s.useLawfare);
  const toggleEmergency = useGameStore((s) => s.toggleEmergency);

  if (!game) return null;

  const derived = selectDerivedModifiers(game);
  const { judiciary } = game;
  const oppParty = game.legislature.parliament.parties.find((p) => !p.isPlayer && p.seats > 0);

  const handlePackCourt = () => {
    const res = packCourt();
    if (!res.ok) toast.error(res.error);
    else toast.success('Đã bổ sung 2 thẩm phán thân cận vào Tòa án.');
  };

  const handleLawfare = () => {
    if (!oppParty) return;
    const res = useLawfare(oppParty.id);
    if (!res.ok) toast.error(res.error);
    else toast.warning(`Đã dùng Lawfare triệt hạ ghế của ${oppParty.name}.`);
  };

  const handleToggleEmergency = () => {
    const res = toggleEmergency(!judiciary.emergencyActive);
    if (!res.ok) toast.error(res.error);
    else
      toast.info(
        !judiciary.emergencyActive
          ? 'Đã ban bố Tình trạng khẩn cấp.'
          : 'Đã dỡ bỏ Tình trạng khẩn cấp.',
      );
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-serif flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5 text-primary" />
            Tư pháp &amp; Bảo hiến
          </CardTitle>
          <Badge variant={judiciary.emergencyActive ? 'destructive' : 'outline'} className="text-[10px]">
            {judiciary.emergencyActive ? 'Khẩn cấp' : CONSTITUTIONAL_REVIEW_MAP[game.setup.constitutionalReview].shortName}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5 text-xs">
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-muted-foreground">Độc lập Tư pháp</span>
            <span className="font-semibold">{Math.round(judiciary.courtIndependence)}%</span>
          </div>
          <Progress value={judiciary.courtIndependence} className="h-1.5" />
        </div>

        <div className="flex justify-between rounded border bg-muted/30 px-2.5 py-1.5 text-[11px]">
          <span className="text-muted-foreground">Thẩm phán trung thành</span>
          <span className="font-semibold">
            {judiciary.judgesLoyal} / {judiciary.judgesTotal} ghế
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {derived.capabilities.has('courtPacking') && (
            <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1" onClick={handlePackCourt}>
              <UserPlus className="h-3 w-3" />
              Nhồi thẩm phán (15 PC)
            </Button>
          )}
          {derived.capabilities.has('lawfare') && oppParty && (
            <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1" onClick={handleLawfare}>
              <Gavel className="h-3 w-3" />
              Lawfare (12 PC)
            </Button>
          )}
          {derived.capabilities.has('stateOfEmergency') && (
            <Button
              size="sm"
              variant={judiciary.emergencyActive ? 'destructive' : 'secondary'}
              className="h-7 text-[11px] gap-1"
              onClick={handleToggleEmergency}
            >
              <ShieldAlert className="h-3 w-3" />
              {judiciary.emergencyActive ? 'Tắt Khẩn cấp' : 'Khẩn cấp (10 PC)'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
