import { useState } from 'react';
import { FileCheck2, Landmark, Scale } from 'lucide-react';
import { toast } from 'sonner';
import { NEWBORN_SCENARIO_MAP } from '@/data/scenarios';
import { SUCCESSION_TREATIES } from '@/engine/newborn/succession';
import { useGameStore } from '@/store/useGameStore';
import { useStampSound } from '@/hooks/useStampSound';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';

interface SuccessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SuccessionDialog({ open, onOpenChange }: SuccessionDialogProps) {
  const game = useGameStore((s) => s.game);
  const negotiateAustravaSuccession = useGameStore((s) => s.negotiateAustravaSuccession);
  const renegotiateSuccessionTreaty = useGameStore((s) => s.renegotiateSuccessionTreaty);
  const { stamp } = useStampSound();

  const [debtShare, setDebtShare] = useState<number>(30);
  const [honorBorder, setHonorBorder] = useState<boolean>(true);

  if (!game || !game.newborn) return null;

  const nb = game.newborn;
  const sc = NEWBORN_SCENARIO_MAP[nb.scenario];
  const estimatedDebt = Math.round((sc.austravaDebtTotal * debtShare) / 100);
  const willRecoverEmbassies = debtShare >= 25;

  const handleConfirmSuccession = () => {
    const res = negotiateAustravaSuccession(debtShare, honorBorder);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    stamp('ĐÃ KÝ KẾ THỪA', 'blue');
    toast.success('Đã hoàn tất vòng đàm phán Kế thừa quốc gia với Austrava.');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            Đàm phán Kế thừa Quốc gia (Công ước Viên 1978–1983)
          </DialogTitle>
          <DialogDescription>
            <CodexText text="Thương lượng phân chia nợ công, tài sản hải ngoại và điều ước với Cộng hòa Liên hiệp Austrava theo [[ke_thua_quoc_gia|Kế thừa quốc gia]]." />
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-xs">
          <div className="rounded-lg border bg-muted/30 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-sm flex items-center gap-1.5">
                <Landmark className="h-4 w-4 text-primary" />
                1. Phân chia Nợ công & Tài sản Hải ngoại
              </span>
              {nb.succession.debtShareAccepted !== null ? (
                <Badge variant="success">
                  Đã chốt: {nb.succession.debtShareAccepted}% nợ • {nb.succession.embassiesRecovered} đại sứ quán
                </Badge>
              ) : (
                <Badge variant="warning">Chưa đàm phán</Badge>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span>Tỷ lệ nợ Austrava chấp nhận gánh ({sc.austravaDebtTotal} tỷ tổng):</span>
                <span className="font-bold text-sm">
                  {debtShare}% (+{estimatedDebt} tỷ nợ công)
                </span>
              </div>
              <Slider
                value={[debtShare]}
                min={0}
                max={60}
                step={5}
                onValueChange={(vals) => setDebtShare(vals[0] ?? 30)}
              />
              <div className="flex flex-wrap gap-1.5">
                {[0, 25, 35, 45].map((preset) => (
                  <Button
                    key={preset}
                    size="sm"
                    variant={debtShare === preset ? 'default' : 'outline'}
                    className="h-7 text-[11px]"
                    onClick={() => setDebtShare(preset)}
                  >
                    {preset === 0 ? 'Từ chối nợ (0%)' : `Gánh ${preset}%`}
                  </Button>
                ))}
              </div>
            </div>

            <div className="rounded border bg-card p-2.5 text-[11px] space-y-1">
              <div>
                <strong>Dự kiến kết quả:</strong>{' '}
                {willRecoverEmbassies
                  ? `Thu hồi ${debtShare >= 40 ? 6 : 4} đại sứ quán, nhận tài sản hải ngoại (+${Math.round(debtShare * 0.15)} tỷ ngân khố), giảm 16% thù địch Austrava.`
                  : 'Không thu hồi được đại sứ quán & tài sản, Austrava chặn xuất khẩu (-0.5% GDP, +15% thù địch).'}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={honorBorder}
                  onChange={(e) => setHonorBorder(e.target.checked)}
                  className="rounded border-input"
                />
                <span>Kế thừa nguyên trạng Hiệp ước Biên giới (Công ước Viên 1978)</span>
              </label>

              <Button size="sm" onClick={handleConfirmSuccession}>
                Chốt Hiệp định (5 PC)
              </Button>
            </div>
          </div>

          <div className="rounded-lg border bg-muted/30 p-3.5 space-y-2.5">
            <div className="font-semibold text-sm flex items-center gap-1.5">
              <FileCheck2 className="h-4 w-4 text-primary" />
              2. Ký lại các Hiệp ước đã hết hiệu lực
            </div>
            <p className="text-muted-foreground">
              Các hiệp ước thương mại và hàng không của Austrava không tự động kế thừa. Cần tối thiểu công nhận Ad hoc để ký lại.
            </p>
            <div className="space-y-2">
              {SUCCESSION_TREATIES.map((t) => {
                const signed = nb.succession.treatiesRenegotiated.includes(t.id);
                return (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded border bg-card p-2.5"
                  >
                    <div className="space-y-0.5 max-w-md">
                      <div className="font-semibold">{t.name}</div>
                      <div className="text-[11px] text-muted-foreground">{t.description}</div>
                    </div>
                    {signed ? (
                      <Badge variant="success">Đã ký lại</Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const res = renegotiateSuccessionTreaty(t.id);
                          if (!res.ok) toast.error(res.error);
                          else {
                            stamp('ĐÃ KÝ HIỆP ƯỚC', 'blue');
                            toast.success(`Đã ký lại ${t.name}`);
                          }
                        }}
                      >
                        Ký lại ({t.pcCost} PC • {t.treasuryCost} tỷ)
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
