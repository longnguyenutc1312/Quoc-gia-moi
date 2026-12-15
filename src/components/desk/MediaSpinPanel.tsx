import { Building2, Crown, Radio, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { MEDIA_MODELS, SPIN_OPTIONS } from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { selectDerivedModifiers } from '@/store/selectors';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function MediaSpinPanel() {
  const game = useGameStore((s) => s.game);
  const setMediaModel = useGameStore((s) => s.setMediaModel);
  const chooseSpin = useGameStore((s) => s.chooseSpin);
  const setRecruitment = useGameStore((s) => s.setRecruitment);
  const launchAntiCorruption = useGameStore((s) => s.launchAntiCorruption);
  const callSnapElection = useGameStore((s) => s.callSnapElection);
  const toggleGerrymandering = useGameStore((s) => s.toggleGerrymandering);
  const amendConstitution = useGameStore((s) => s.amendConstitution);

  if (!game) return null;

  const derived = selectDerivedModifiers(game);
  const { bureaucracy, media, legislature } = game;

  const handleAction = (fn: () => { ok: boolean; error?: string }, okMsg: string) => {
    const res = fn();
    if (!res.ok) toast.error(res.error);
    else toast.success(okMsg);
  };

  return (
    <div className="space-y-4">
      {/* Truyền thông & Spin */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base font-serif flex items-center gap-2">
              <Radio className="h-4 w-4 text-primary" />
              Truyền thông &amp; Định hướng Dư luận
            </CardTitle>
            <Badge variant="outline" className="text-[11px]">
              Tin cậy: {Math.round(media.trust)}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div>
            <div className="font-semibold mb-1.5">Mô hình Truyền thông (đổi tốn 8 PC)</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MEDIA_MODELS.map((m) => {
                const active = media.model === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleAction(() => setMediaModel(m.id), `Đã chuyển sang ${m.name}.`)}
                    className={`rounded-md border p-2.5 text-left transition-colors ${
                      active ? 'border-primary bg-primary/10' : 'hover:bg-muted/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-semibold">
                      <span>{m.name}</span>
                      {active && <Badge className="text-[9px]">Đang dùng</Badge>}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">{m.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="font-semibold mb-1.5">Định hướng Dư luận trong Quý</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SPIN_OPTIONS.map((sp) => {
                const selected = media.lastSpin === sp.id;
                return (
                  <div key={sp.id} className="rounded-md border p-2.5 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span>{sp.name}</span>
                        <Badge variant="secondary" className="text-[10px] whitespace-nowrap shrink-0">
                          {sp.pcCost} PC
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">{sp.description}</p>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {sp.effectChips.map((chip) => (
                          <span
                            key={chip.label}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium border ${
                              chip.tone === 'positive'
                                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {chip.label}
                          </span>
                        ))}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={selected ? 'secondary' : 'outline'}
                      className="h-7 text-xs w-full"
                      disabled={selected}
                      onClick={() => handleAction(() => chooseSpin(sp.id), `Đã kích hoạt: ${sp.name}`)}
                    >
                      {selected ? 'Đã chọn Quý này' : 'Áp dụng'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bộ máy Hành chính */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base font-serif flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              Bộ máy Hành chính &amp; Quan liêu
            </CardTitle>
            <div className="flex gap-1.5">
              {game.hidden.chillingEffectTurns > 0 && (
                <Badge variant="warning" className="text-[10px]">
                  Sợ sai ({game.hidden.chillingEffectTurns} Quý)
                </Badge>
              )}
              <Badge variant="outline" className="text-[10px]">
                Hiệu suất {Math.round(bureaucracy.efficiency)}% • Thủ tục {Math.round(bureaucracy.redTape)}%
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={bureaucracy.recruitment === 'meritocracy' ? 'default' : 'outline'}
              className="h-7 text-xs"
              disabled={bureaucracy.recruitment === 'meritocracy'}
              onClick={() => handleAction(() => setRecruitment('meritocracy'), 'Đã chuyển sang chế độ Thực tài.')}
            >
              Tuyển dụng Thực tài (8 PC)
            </Button>
            <Button
              size="sm"
              variant={bureaucracy.recruitment === 'patronage' ? 'default' : 'outline'}
              className="h-7 text-xs"
              disabled={bureaucracy.recruitment === 'patronage'}
              onClick={() => handleAction(() => setRecruitment('patronage'), 'Đã chuyển sang chế độ Thân hữu.')}
            >
              Tuyển dụng Thân hữu (8 PC)
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              size="sm"
              variant="secondary"
              className="h-7 text-xs"
              onClick={() =>
                handleAction(() => launchAntiCorruption('moderate'), 'Đã thanh tra kỷ luật mức vừa.')
              }
            >
              Chống tham nhũng Vừa (7 PC)
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="h-7 text-xs gap-1"
              onClick={() =>
                handleAction(
                  () => launchAntiCorruption('extreme'),
                  'Chiến dịch Cực đoan: Tham nhũng giảm mạnh, bộ máy tạm đóng băng 3 Quý.',
                )
              }
            >
              <ShieldAlert className="h-3 w-3" />
              Chiến dịch Cực đoan (12 PC)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quyền lực Hiến pháp & Bầu cử */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-serif flex items-center gap-2">
            <Crown className="h-4 w-4 text-primary" />
            Đặc quyền Hiến pháp &amp; Bầu cử
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 text-xs">
          {derived.capabilities.has('snapElection') && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => handleAction(callSnapElection, 'Đã tổ chức Bầu cử sớm!')}
            >
              Giải tán QH &amp; Bầu cử sớm (10 PC)
            </Button>
          )}
          {derived.capabilities.has('gerrymandering') && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              disabled={Boolean(game.events.flags['gerrymandering_next'])}
              onClick={() =>
                handleAction(toggleGerrymandering, 'Đã vẽ lại khu vực bầu cử cho kỳ tới.')
              }
            >
              {game.events.flags['gerrymandering_next']
                ? 'Đã bật Gerrymandering'
                : 'Vẽ lại khu vực bầu cử (12 PC)'}
            </Button>
          )}
          {!legislature.termLimitRemoved && legislature.termLimit !== null && (
            <Button
              size="sm"
              variant="destructive"
              className="h-7 text-xs"
              onClick={() =>
                handleAction(
                  () => amendConstitution('removeTermLimit'),
                  'Đã tu chính Hiến pháp bãi bỏ giới hạn nhiệm kỳ!',
                )
              }
            >
              Sửa Hiến pháp: Bỏ giới hạn nhiệm kỳ (25 PC)
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() =>
              handleAction(
                () => amendConstitution('judicialReform'),
                'Đã tu chính Hiến pháp củng cố Tòa án!',
              )
            }
          >
            Tu chính củng cố Tư pháp (25 PC)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
