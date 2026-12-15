import { useState } from 'react';
import { CheckCircle2, FileText, Megaphone, ShieldCheck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { Bill } from '@/types';
import { POLICY_MAP } from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { playStampSound, playGavelSound, playUiClick } from '@/lib/sound';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { DossierFrame } from './DossierFrame';
import { LobbyDialog } from './LobbyDialog';
import { CourtRulingDialog } from './CourtRulingDialog';

export function BillCard() {
  const game = useGameStore((s) => s.game);
  const passBillPreReview = useGameStore((s) => s.passBillPreReview);
  const voteBill = useGameStore((s) => s.voteBill);
  const withdrawBill = useGameStore((s) => s.withdrawBill);
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const sfxVolume = useUiStore((s) => s.sfxVolume);
  const triggerStamp = useUiStore((s) => s.triggerStamp);

  const [lobbyBillTarget, setLobbyBillTarget] = useState<Bill | null>(null);
  const [rulingBillTarget, setRulingBillTarget] = useState<Bill | null>(null);

  if (!game) return null;

  const activeBills = game.legislature.bills.filter(
    (b) => b.stage === 'preReview' || b.stage === 'parliament' || b.stage === 'court',
  );

  const handleVote = (bill: Bill) => {
    const res = voteBill(bill.id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    if (soundEnabled) {
      playGavelSound(sfxVolume);
      playStampSound(res.passed && res.verdict !== 'unconstitutional' ? 'approve' : 'reject', sfxVolume);
    }

    if (!res.passed) {
      triggerStamp('BỊ BÁC BỎ', 'red');
      toast.error('Dự luật không đạt đủ đa số tại Quốc hội.');
    } else if (res.verdict === 'unconstitutional') {
      triggerStamp('VI HIẾN', 'red');
      toast.warning('Tòa án Hiến pháp đã tuyên dự luật VI HIẾN! Vui lòng chọn hướng xử lý.');
    } else {
      triggerStamp('ĐÃ PHÊ DUYỆT', 'blue');
      toast.success('Dự luật đã vượt qua Quốc hội & Bảo hiến và bắt đầu triển khai.');
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base font-serif flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            Quy trình Lập pháp &amp; Bảo hiến
          </CardTitle>
          <Badge variant="outline" className="text-[11px]">
            {game.legislature.billsThisTurn}/2 dự luật Quý này
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {activeBills.length === 0 ? (
          <div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
            Chưa có dự luật nào đang chờ tại Quốc hội hoặc Tòa án. Hãy vào tab{' '}
            <strong>Cây Chính sách</strong> để trình dự luật mới.
          </div>
        ) : (
          activeBills.map((bill) => {
            const node = POLICY_MAP[bill.policyId];
            const pct = Math.min(100, Math.round((bill.projectedSupport / bill.required) * 100));
            const willPass = bill.projectedSupport >= bill.required;

            return (
              <DossierFrame
                key={bill.id}
                dossierCode={`DL-${bill.introducedTurn}/${bill.policyId.toUpperCase()}`}
                quarterLabel={`Năm ${game.calendar.year}, Quý ${game.calendar.quarter}`}
                title={node?.name ?? bill.policyId}
                classification={
                  bill.stage === 'preReview'
                    ? 'TIỀN KIỂM'
                    : bill.stage === 'court'
                      ? 'VI HIẾN'
                      : 'QUỐC HỘI'
                }
              >
                <div className="space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span>Hiệu lực: {Math.round(bill.strength * 100)}%</span>
                    {bill.sensitive && (
                      <Badge variant="warning" className="text-[10px]">
                        Nhạy cảm Hiến pháp
                      </Badge>
                    )}
                    {bill.viaExecutiveOrder && (
                      <Badge variant="secondary" className="text-[10px]">
                        Sắc lệnh
                      </Badge>
                    )}
                  </div>

                  {bill.stage === 'parliament' && (
                    <>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Phiếu dự kiến tại Quốc hội</span>
                          <span
                            className={
                              willPass
                                ? 'font-bold text-emerald-700 dark:text-emerald-400'
                                : 'font-bold text-rose-700 dark:text-rose-400'
                            }
                          >
                            {bill.projectedSupport} / {bill.required} ghế
                          </span>
                        </div>
                        <Progress
                          value={pct}
                          className="h-2"
                          indicatorClassName={willPass ? 'bg-emerald-600' : 'bg-amber-500'}
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          onClick={() => {
                            if (soundEnabled) playUiClick(sfxVolume);
                            setLobbyBillTarget(bill);
                          }}
                        >
                          <Megaphone className="h-3 w-3" />
                          Vận động hành lang
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={() => handleVote(bill)}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Đưa ra bỏ phiếu
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs gap-1 text-muted-foreground"
                          onClick={() => {
                            if (soundEnabled) playUiClick(sfxVolume);
                            withdrawBill(bill.id);
                          }}
                        >
                          <XCircle className="h-3 w-3" />
                          Rút
                        </Button>
                      </div>
                    </>
                  )}

                  {bill.stage === 'preReview' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded bg-muted/40 p-2">
                      <span className="text-[11px]">
                        Hội đồng Bảo hiến đang tiền kiểm dự luật trước khi ra Quốc hội.
                      </span>
                      <Button
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={() => {
                          const res = passBillPreReview(bill.id);
                          if (!res.ok) toast.error(res.error);
                          else {
                            if (soundEnabled) playUiClick(sfxVolume);
                            toast.info('Đã hoàn tất tiền kiểm.');
                          }
                        }}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        Thông qua Tiền kiểm
                      </Button>
                    </div>
                  )}

                  {bill.stage === 'court' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-rose-500/40 bg-rose-500/10 p-2.5">
                      <span className="text-[11px] font-medium text-rose-800 dark:text-rose-200">
                        Tòa án tuyên dự luật VI HIẾN. Chọn hướng xử lý của Nguyên thủ.
                      </span>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="h-7 text-xs"
                        onClick={() => setRulingBillTarget(bill)}
                      >
                        Xử lý phán quyết
                      </Button>
                    </div>
                  )}
                </div>
              </DossierFrame>
            );
          })
        )}
      </CardContent>

      <LobbyDialog
        bill={
          lobbyBillTarget
            ? game.legislature.bills.find((b) => b.id === lobbyBillTarget.id) ?? null
            : null
        }
        open={Boolean(lobbyBillTarget)}
        onOpenChange={(open) => {
          if (!open) setLobbyBillTarget(null);
        }}
      />

      <CourtRulingDialog
        bill={
          rulingBillTarget
            ? game.legislature.bills.find((b) => b.id === rulingBillTarget.id) ?? null
            : null
        }
        open={Boolean(rulingBillTarget)}
        onOpenChange={(open) => {
          if (!open) setRulingBillTarget(null);
        }}
      />
    </Card>
  );
}
