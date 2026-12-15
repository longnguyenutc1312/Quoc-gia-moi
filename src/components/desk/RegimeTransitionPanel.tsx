import { useState } from 'react';
import { toast } from 'sonner';
import { useGameStore } from '@/store/useGameStore';
import { isAuthoritarianRegime } from '@/engine/setup/validateSetup';
import type { GameState, RegimeTransitionDirection, VetoStrategy } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const STEP_LABELS = ['Cửa sổ Cơ hội', 'Điểm Phủ quyết', 'Khóa Quy tắc Mới', 'Hấp thụ Phản ứng'];

export function RegimeTransitionPanel() {
  const game = useGameStore((s) => s.game);
  const begin = useGameStore((s) => s.beginRegimeTransition);
  const advance = useGameStore((s) => s.advanceRegimeTransition);
  const [strategy, setStrategy] = useState<VetoStrategy>('personnel');
  if (!game) return null;
  const resolvedGame = game as GameState;
  const transition = resolvedGame.regimeTransition;
  const active = transition?.active ?? false;
  const step = transition?.step ?? 1;
  const direction = transition?.direction ?? null;
  const governmentSeats = resolvedGame.legislature.parliament.parties
    .filter((party) => party.isPlayer || party.inGovernment)
    .reduce((sum, party) => sum + party.seats, 0);
  const majority = governmentSeats >= resolvedGame.legislature.parliament.majorityThreshold;

  const handleBegin = (value: RegimeTransitionDirection) => {
    const result = begin(value);
    if (!result.ok) toast.error(result.error);
    else toast.success('Đã mở Hội nghị Quốc sự. Tiến trình có bốn bước và có thể gây phản ứng mạnh.');
  };
  const handleStep = (target: 2 | 3 | 4) => {
    const result = advance(target, target === 2 ? strategy : undefined);
    if (!result.ok) toast.error(result.error);
    else toast.success(target === 4 ? 'Đã xử lý bước cuối của chuyển hóa thể chế.' : `Đã hoàn tất bước ${target} của tiến trình.`);
  };

  return (
    <Card className="border-primary/30">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-sm font-serif">Chuyển hóa Thể chế giữa nhiệm kỳ</CardTitle>
          {active && <Badge variant={direction === 'backsliding' ? 'destructive' : 'warning'}>Bước {step}/4</Badge>}
        </div>
        <p className="text-[11px] text-muted-foreground">Hội nghị Quốc sự mở một tiến trình bốn bước, không xóa bỏ ngay các điểm phủ quyết và có thể làm tăng nguy cơ bất ổn.</p>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        {active ? (
          <>
            <div className="space-y-1">
              <div className="flex justify-between gap-2"><span>Tiến trình {direction === 'backsliding' ? 'xói mòn dân chủ' : 'chuyển giao dân chủ hóa'}</span><span>{transition?.stepsCompleted.length ?? 0}/4 bước</span></div>
              <Progress value={((transition?.stepsCompleted.length ?? 0) / 4) * 100} />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">{STEP_LABELS.map((label, index) => <div key={label} className={`rounded border px-1.5 py-1 text-center text-[10px] ${transition?.stepsCompleted.includes(index + 1) ? 'border-primary bg-primary/10 text-primary' : 'text-muted-foreground'}`}>{index + 1}. {label}</div>)}</div>
            </div>
            <div className="rounded border bg-muted/40 p-2 text-[11px]">
              <div className="font-semibold">Điều kiện và rủi ro</div>
              <div>Vốn Chính trị: {resolvedGame.resources.politicalCapital} • Đa số ghế: {governmentSeats}/{resolvedGame.legislature.parliament.totalSeats} ({majority ? 'đạt' : 'chưa đạt'}) • Pháp quyền: {resolvedGame.core.ruleOfLaw.toFixed(0)}/100</div>
              <div className={transition?.risk && transition.risk >= 55 ? 'font-semibold text-rose-600' : 'text-muted-foreground'}>Nguy cơ bất ổn ước tính: {transition?.risk.toFixed(0)}%{direction === 'democratization' ? ` • Sức mạnh Quân đội: ${resolvedGame.factions.military.power.toFixed(0)}` : ''}</div>
              <div className="text-muted-foreground">Xói mòn dân chủ có thể dẫn đến đóng băng quỹ và cấm vận; dân chủ hóa vội vã có thể gây đảo chính. Pháp quyền thấp làm tăng rủi ro.</div>
            </div>
            {step === 2 && <fieldset className="grid grid-cols-1 md:grid-cols-3 gap-1.5"><legend className="mb-1 font-semibold">Chiến thuật xử lý điểm phủ quyết (−5 Vốn Chính trị)</legend>{([
              ['personnel', 'Thay nhân sự, mở rộng tòa và cơ quan giám sát'],
              ['bypass', 'Đi vòng thủ tục bằng biện pháp đặc biệt'],
              ['compromise', 'Thỏa hiệp và nhượng bộ cho lực lượng cũ'],
            ] as [VetoStrategy, string][]).map(([id, label]) => <label key={id} className={`cursor-pointer rounded border p-2 ${strategy === id ? 'border-primary bg-primary/10' : ''}`}><input type="radio" name="veto-strategy" checked={strategy === id} onChange={() => setStrategy(id)} className="mr-1.5" />{label}</label>)}</fieldset>}
            <Button size="sm" onClick={() => handleStep(step as 2 | 3 | 4)} disabled={step === 4 && (transition?.reactionTurns ?? 0) > 0}>
              {step === 2 ? 'Thực thi chiến thuật' : step === 3 ? 'Khóa quy tắc mới (−6 Vốn Chính trị)' : 'Hấp thụ phản ứng và hoàn tất'}
            </Button>
          </>
        ) : (
          <>
            <div className="rounded border bg-muted/40 p-2 text-[11px]">Điều kiện sơ bộ: ≥8 Vốn Chính trị, đa số ghế hoặc áp lực xã hội/tình trạng khẩn cấp. Tiến trình dân chủ hóa còn phụ thuộc vào sức mạnh và sự ủng hộ của Quân đội.</div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="destructive" disabled={resolvedGame.resources.politicalCapital < 8} onClick={() => handleBegin('backsliding')}>Mở tiến trình Xói mòn Dân chủ</Button>
              {isAuthoritarianRegime(resolvedGame.setup.regime) && (
                <Button size="sm" variant="outline" disabled={resolvedGame.resources.politicalCapital < 8} onClick={() => handleBegin('democratization')}>Mở tiến trình Chuyển giao Dân chủ hóa</Button>
              )}
            </div>
            {transition?.history.slice(-3).map((record, index) => <div key={`${record.turn}-${index}`} className="text-[10px] text-muted-foreground">Quý {record.turn}: {record.fromRegime} → {record.toRegime} ({record.outcome === 'completed' ? 'hoàn tất' : 'thất bại'})</div>)}
          </>
        )}
      </CardContent>
    </Card>
  );
}
