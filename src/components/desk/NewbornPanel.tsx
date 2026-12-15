import { useState } from 'react';
import {
  Award,
  Coins,
  Flag,
  Globe,
  Handshake,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { NATIONS } from '@/data/nations';
import { NEWBORN_SCENARIO_MAP } from '@/data/scenarios';
import { SOFT_RECOGNITION_ORGS } from '@/engine/newborn/montevideo';
import { useGameStore } from '@/store/useGameStore';
import { useStampSound } from '@/hooks/useStampSound';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { SuccessionDialog } from './SuccessionDialog';

const TIER_LABELS: Record<string, string> = {
  unrecognized: 'Chưa công nhận',
  adHoc: 'Tạm thời',
  deFacto: 'Thực tế',
  deJure: 'Chính thức',
};

export function NewbornPanel() {
  const game = useGameStore((s) => s.game);
  const joinSoftOrg = useGameStore((s) => s.joinSoftOrg);
  const bidUnMembership = useGameStore((s) => s.bidUnMembership);
  const changeCurrencyRegime = useGameStore((s) => s.changeCurrencyRegime);
  const toggleGrayEconomyMode = useGameStore((s) => s.toggleGrayEconomyMode);
  const setCitizenshipPolicy = useGameStore((s) => s.setCitizenshipPolicy);
  const doCheckbookDiplomacy = useGameStore((s) => s.doCheckbookDiplomacy);
  const requestPatron = useGameStore((s) => s.requestPatron);
  const breakHallstein = useGameStore((s) => s.breakHallstein);
  const { stamp } = useStampSound();

  const [successionOpen, setSuccessionOpen] = useState(false);

  if (!game || !game.newborn) return null;

  const nb = game.newborn;
  const sc = NEWBORN_SCENARIO_MAP[nb.scenario];
  const unMember = game.diplomacy.organizations.un?.status === 'member';
  const grayActive = Boolean(game.events.flags.grayEconomyActive);

  const montevideoAvg = Math.round(
    (nb.montevideo.population +
      nb.montevideo.territory +
      nb.montevideo.government +
      nb.montevideo.capacity) /
      4,
  );

  const handleUnBid = () => {
    const res = bidUnMembership();
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    if (res.admitted) {
      stamp('GIA NHẬP HĐLQG', 'blue', 1000);
      toast.success('Lịch sử! Quốc gia đã gia nhập Hội đồng Liên quốc gia!');
    } else {
      stamp('BỊ VETO', 'red');
      toast.warning('Đơn gia nhập Hội đồng Liên quốc gia bị phủ quyết tại Hội đồng Bảo an.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Tổng quan kịch bản & 4 trụ cột Montevideo */}
      <Card>
        <CardHeader className="pb-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="font-serif text-base flex items-center gap-2">
                <Flag className="h-4 w-4 text-primary" />
                Hồ sơ Độc lập: {sc.name}
              </CardTitle>
              <div className="text-xs text-muted-foreground mt-0.5">
                <CodexText text="Đánh giá tư cách chủ thể theo [[montevideo_1933|Công ước Montevideo 1933]]" />
              </div>
            </div>
            <Badge variant={unMember || game.diplomacy.recognitionLevel === 'deJure' ? 'success' : 'secondary'}>
              {TIER_LABELS[game.diplomacy.recognitionLevel] ?? game.diplomacy.recognitionLevel}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: 'Dân cư ổn định', val: nb.montevideo.population },
              { label: 'Lãnh thổ xác định', val: nb.montevideo.territory },
              { label: 'Chính phủ hiệu quả', val: nb.montevideo.government },
              { label: 'Năng lực đối ngoại', val: nb.montevideo.capacity },
            ].map((pillar) => (
              <div key={pillar.label} className="rounded border bg-muted/30 p-2 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">{pillar.label}</span>
                  <span className="font-bold">{Math.round(pillar.val)}%</span>
                </div>
                <Progress value={pillar.val} className="h-1.5" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <div className="rounded border p-2.5 bg-card">
              <div className="text-[11px] text-muted-foreground">Kiểm soát hiệu quả</div>
              <div className="text-sm font-bold">{Math.round(nb.effectiveControl)}%</div>
            </div>
            <div className="rounded border p-2.5 bg-card">
              <div className="text-[11px] text-muted-foreground">Thù địch Austrava</div>
              <div className="text-sm font-bold text-rose-600 dark:text-rose-400">
                {Math.round(nb.motherHostility)}%
              </div>
            </div>
            <div className="rounded border p-2.5 bg-card">
              <div className="text-[11px] text-muted-foreground">Trung bình Montevideo</div>
              <div className="text-sm font-bold">{montevideoAvg}%</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setSuccessionOpen(true)}>
              <Scale className="h-3.5 w-3.5" />
              Đàm phán Kế thừa Quốc gia (Austrava)
            </Button>

            {!unMember ? (
              <Button size="sm" className="gap-1.5" onClick={handleUnBid}>
                <Award className="h-3.5 w-3.5" />
                Nộp đơn Gia nhập Hội đồng Liên quốc gia (12 PC)
              </Button>
            ) : (
              <Badge variant="success">Đã là thành viên chính thức HĐLQG</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Ngoại giao đường vòng (FIFA/IOC/UPU/ICANN) */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="font-serif text-sm flex items-center gap-2">
            <Globe className="h-4 w-4 text-primary" />
            Ngoại giao Đường vòng (Tổ chức Phi chính trị)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {SOFT_RECOGNITION_ORGS.map((org) => {
            const joined = nb.softRecognitionOrgs.includes(org.id);
            return (
              <div key={org.id} className="rounded border p-2.5 bg-card flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold">{org.acronym}</span>
                    {joined ? (
                      <Badge variant="success">Đã gia nhập</Badge>
                    ) : (
                      <Badge variant="outline">Kiểm soát ≥ {org.minEffectiveControl}%</Badge>
                    )}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{org.description}</div>
                </div>
                {!joined && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full h-7 text-[11px]"
                    onClick={() => {
                      const res = joinSoftOrg(org.id);
                      if (!res.ok) toast.error(res.error);
                      else {
                        stamp(`GIA NHẬP ${org.acronym}`, 'blue');
                        toast.success(`Đã gia nhập ${org.name}`);
                      }
                    }}
                  >
                    Vận động ({org.pcCost} PC • {org.treasuryCost} tỷ)
                  </Button>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Tiền tệ & Quốc tịch */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-sm flex items-center gap-2">
              <Coins className="h-4 w-4 text-primary" />
              3 Ngã rẽ Tiền tệ & Kinh tế Xám
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {(
              [
                {
                  id: 'motherCurrency',
                  label: 'Dùng tiền Quốc gia cũ',
                  desc: 'Giao dịch ổn định nhưng dễ chịu rủi ro gián đoạn thanh khoản từ Austrava.',
                },
                {
                  id: 'dollarized',
                  label: 'Đô la hóa (Ngoại tệ mạnh)',
                  desc: 'Hạ lạm phát ngay nhưng mất quyền tự chủ chính sách tiền tệ.',
                },
                {
                  id: 'newCurrency',
                  label: 'Phát hành Đồng tiền mới',
                  desc: 'Tăng mạnh chủ quyền; nếu ngân khố < 80 tỷ sẽ sốc tỷ giá 2 lượt.',
                },
              ] as const
            ).map((opt) => {
              const active = game.economy.currency === opt.id;
              return (
                <div
                  key={opt.id}
                  className={`rounded border p-2 flex items-center justify-between gap-2 ${
                    active ? 'border-primary bg-primary/5' : 'bg-card'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{opt.label}</div>
                    <div className="text-[11px] text-muted-foreground">{opt.desc}</div>
                  </div>
                  {active ? (
                    <Badge>Đang dùng</Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-[11px] shrink-0"
                      onClick={() => {
                        const res = changeCurrencyRegime(opt.id);
                        if (!res.ok) toast.error(res.error);
                        else {
                          stamp('ĐỔI TIỀN TỆ', 'blue');
                          toast.success(`Đã chuyển sang ${opt.label}`);
                        }
                      }}
                    >
                      Chọn (6 PC)
                    </Button>
                  )}
                </div>
              );
            })}

            <div className="pt-1 flex items-center justify-between rounded border bg-muted/30 p-2">
              <div>
                <div className="font-semibold">Cơ chế Kinh tế Xám (Ứng phó cô lập IBN)</div>
                <div className="text-[11px] text-muted-foreground">
                  +4% thu ngân sách/lượt nhưng tăng tham nhũng và giảm pháp quyền.
                </div>
              </div>
              <Button
                size="sm"
                variant={grayActive ? 'destructive' : 'outline'}
                className="h-7 text-[11px] shrink-0"
                onClick={() => {
                  const res = toggleGrayEconomyMode();
                  if (!res.ok) toast.error(res.error);
                  else toast.info(grayActive ? 'Đã đóng Kinh tế xám.' : 'Đã mở Kinh tế xám.');
                }}
              >
                {grayActive ? 'Tắt (3 PC)' : 'Bật (3 PC)'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-sm flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              Bài toán Quốc tịch & Đối phó Quốc gia cũ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="rounded border p-2.5 bg-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Chính sách Quốc tịch</span>
                <Badge variant="outline">
                  {nb.citizenship === 'zeroOption'
                    ? 'Zero Option'
                    : nb.citizenship === 'screening'
                      ? 'Sàng lọc'
                      : 'Chưa ban hành'}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant={nb.citizenship === 'zeroOption' ? 'default' : 'outline'}
                  className="h-8 text-[11px]"
                  onClick={() => {
                    const res = setCitizenshipPolicy('zeroOption');
                    if (!res.ok) toast.error(res.error);
                    else {
                      stamp('ZERO OPTION', 'blue');
                      toast.success('Đã ban hành Luật Quốc tịch Zero Option.');
                    }
                  }}
                >
                  Zero Option (5 PC)
                </Button>
                <Button
                  size="sm"
                  variant={nb.citizenship === 'screening' ? 'default' : 'outline'}
                  className="h-8 text-[11px]"
                  onClick={() => {
                    const res = setCitizenshipPolicy('screening');
                    if (!res.ok) toast.error(res.error);
                    else {
                      stamp('SÀNG LỌC', 'red');
                      toast.success('Đã ban hành Luật Quốc tịch Sàng lọc.');
                    }
                  }}
                >
                  Sàng lọc (5 PC)
                </Button>
              </div>
            </div>

            <div className="rounded border p-2.5 bg-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold flex items-center gap-1">
                  {nb.hallsteinActive ? (
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  )}
                  Học thuyết Hallstein & Bảo trợ
                </span>
                <Badge variant={nb.hallsteinActive ? 'destructive' : 'success'}>
                  {nb.hallsteinActive ? 'Đang phong tỏa' : 'Đã phá vỡ'}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-2">
                {nb.hallsteinActive && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-[11px]"
                    onClick={() => {
                      const res = breakHallstein();
                      if (!res.ok) toast.error(res.error);
                      else {
                        stamp('PHÁ HALLSTEIN', 'blue');
                        toast.success('Đã triển khai chiến dịch hóa giải Học thuyết Hallstein.');
                      }
                    }}
                  >
                    Hóa giải Hallstein (8 PC • 8 tỷ)
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-[11px]"
                  onClick={() => {
                    const res = requestPatron('valeria');
                    if (!res.ok) toast.error(res.error);
                    else {
                      stamp('BẢO TRỢ CHIẾN LƯỢC', 'blue');
                      toast.success('Đã thiết lập bảo trợ từ Liên bang Valeria.');
                    }
                  }}
                >
                  Nhờ Valeria bảo trợ (7 PC)
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-[11px]"
                  onClick={() => {
                    const res = requestPatron('korsakov');
                    if (!res.ok) toast.error(res.error);
                    else {
                      stamp('BẢO TRỢ CHIẾN LƯỢC', 'blue');
                      toast.success('Đã thiết lập bảo trợ từ Korsakov.');
                    }
                  }}
                >
                  Nhờ Korsakov bảo trợ (7 PC)
                </Button>
              </div>
              {game.diplomacy.patron && (
                <div className="text-[11px] text-muted-foreground">
                  Siêu cường bảo trợ: <strong>{game.diplomacy.patron}</strong> • Nguy cơ chư hầu:{' '}
                  <strong>{Math.round(nb.clientStateRisk)}%</strong>
                </div>
              )}
            </div>

            <div className="rounded border p-2.5 bg-card space-y-1.5">
              <div className="font-semibold flex items-center gap-1">
                <Handshake className="h-3.5 w-3.5 text-primary" />
                Ngoại giao Séc (5 PC • 10 tỷ / lượt)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {NATIONS.filter((n) => game.diplomacy.nations[n.id]?.recognition !== 'deJure').map(
                  (n) => (
                    <Button
                      key={n.id}
                      size="sm"
                      variant="outline"
                      className="h-7 text-[11px]"
                      onClick={() => {
                        const res = doCheckbookDiplomacy(n.id);
                        if (!res.ok) toast.error(res.error);
                        else {
                          stamp('NGOẠI GIAO SÉC', 'blue');
                          toast.success(`Đã triển khai Ngoại giao Séc với ${n.shortName}`);
                        }
                      }}
                    >
                      {n.shortName} ({game.diplomacy.nations[n.id]?.recognition})
                    </Button>
                  ),
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <SuccessionDialog open={successionOpen} onOpenChange={setSuccessionOpen} />
    </div>
  );
}
