import { Building2, Globe2, Handshake, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { NATIONS } from '@/data/nations';
import { ORGANIZATIONS } from '@/data/organizations';
import { useGameStore } from '@/store/useGameStore';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FOREIGN_DOCTRINE_MAP, FOREIGN_DOCTRINES } from '@/data/foreignDoctrines';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { SummitDialog } from './SummitDialog';
import { TREATY_MAP } from '@/data/treaties';
import { PARTNERSHIP_TIER_BENEFITS } from '@/engine/diplomacy/summits';

const RECOGNITION_LABELS = {
  unrecognized: 'Chưa công nhận',
  adHoc: 'Tạm thời',
  deFacto: 'Thực tế',
  deJure: 'Chính thức',
};

const SANCTION_LABELS = {
  targeted: 'Cấm vận mục tiêu',
  economic: 'Cấm vận kinh tế',
  technology: 'Cấm vận công nghệ',
  swiftCutoff: 'Ngắt kết nối IBN',
};

export function DiplomacyPanel() {
  const game = useGameStore((s) => s.game);
  const improveNationRelation = useGameStore((s) => s.improveNationRelation);
  const requestNationRecognition = useGameStore((s) => s.requestNationRecognition);
  const applyOrganization = useGameStore((s) => s.applyOrganization);
  const requestImfBailout = useGameStore((s) => s.requestImfBailout);
  const toggleHedging = useGameStore((s) => s.toggleHedging);
  const negotiateSanctionRelief = useGameStore((s) => s.negotiateSanctionRelief);
  const setSoftPowerProgram = useGameStore((s) => s.setSoftPowerProgram);
  const toggleAntiCoercionInstrument = useGameStore((s) => s.toggleAntiCoercionInstrument);
  const switchForeignDoctrine = useGameStore((s) => s.switchForeignDoctrine);
  const activateDoctrineSkill = useGameStore((s) => s.activateDoctrineSkill);

  if (!game) return null;

  const { diplomacy } = game;
  const doctrineId = diplomacy.doctrine ?? 'bamboo';
  const doctrine = FOREIGN_DOCTRINE_MAP[doctrineId];
  const order = game.globalOrder?.worldOrder ?? 'rulesBased';
  const orderLabel = order === 'rulesBased' ? 'Trật tự Luật lệ' : order === 'coldWar' ? 'Chiến tranh Lạnh' : 'Vô chính phủ';

  return (
    <div className="space-y-4">
      <Card className="border-primary/40 bg-primary/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-serif">Học thuyết Đối ngoại Hiện hành</CardTitle>
          <CardDescription>{doctrine.name} · {doctrine.group}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <p>{doctrine.philosophy}</p>
          <div className="grid gap-2 md:grid-cols-2"><p><b>Ưu thế:</b> {doctrine.advantages}</p><p><b>Ràng buộc:</b> {doctrine.constraints}</p></div>
          <p><b>Phù hợp với {orderLabel}:</b> {doctrine.orders[order]}</p>
          <p className="text-muted-foreground"><b>Kỹ năng:</b> {doctrine.skill} · <b>Bị động:</b> {doctrine.passive} · Hồi chiêu {diplomacy.doctrineCooldown ?? 0} Quý · Độ trễ tích hợp {diplomacy.doctrineTransitionLag ?? 0} Quý</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => { const result=activateDoctrineSkill(); if(!result.ok)toast.error(result.error); else toast.success('Đã thi hành kỹ năng học thuyết.'); }}>{doctrineId==='pandaWolf'?'Chuyển pha Hòa dịu / Cứng rắn':'Kích hoạt Kỹ năng Đặc thù'}</Button>
            <Dialog>
              <DialogTrigger asChild><Button size="sm" variant="outline">Chuyển đổi Học thuyết Đối ngoại</Button></DialogTrigger>
              <DialogContent className="max-h-[85vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Chuyển đổi Học thuyết Đối ngoại</DialogTitle><DialogDescription>Mỗi lần bẻ lái làm suy giảm quan hệ với các đối tác và uy tín ngoại giao; quá trình tích hợp kéo dài nhiều Quý.</DialogDescription></DialogHeader>
                <div className="space-y-2">{FOREIGN_DOCTRINES.filter((item)=>item.id!==doctrineId).map((item)=><div key={item.id} className="rounded border p-3 text-xs space-y-1"><div className="font-semibold">{item.name}</div><div>{item.philosophy}</div><div>Chi phí: {item.switchCost} Vốn Chính trị · Sốc quan hệ: −{item.shock} điểm với các đối tác, −{Math.round(item.shock/4)} uy tín ngoại giao.</div><Button size="sm" className="mt-1" variant="secondary" disabled={game.resources.politicalCapital<item.switchCost} onClick={()=>{const result=switchForeignDoctrine(item.id);if(!result.ok)toast.error(result.error);else toast.success(`Đã chuyển sang ${item.name}.`);}}>Xác nhận chuyển đổi</Button></div>)}</div>
              </DialogContent>
            </Dialog>
          </div>
          <div className="border-t pt-3"><SummitDialog /></div>
        </CardContent>
      </Card>
      {(diplomacy.activeTreaties?.length ?? 0)>0&&<Card><CardHeader className="pb-2"><CardTitle className="text-sm font-serif">Các Hiệp ước Đang Hiệu lực</CardTitle></CardHeader><CardContent className="space-y-2">{diplomacy.activeTreaties!.map((active)=><div key={active.id} className="rounded border p-3 text-xs"><b>{TREATY_MAP[active.templateId].name}</b><p className="mt-1">{TREATY_MAP[active.templateId].periodicBenefit}</p><p className="text-orange-700">Ràng buộc: {active.bindingTerms.join(' · ')||'Đã gỡ bằng Thư phụ lục'} · Rà soát sau {active.reviewTurnsLeft} Quý{active.provisional?' · Áp dụng tạm thời':''}</p></div>)}</CardContent></Card>}
      {/* Tổng quan Vị thế & Chiến lược */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-sm font-serif flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-primary" />
              Vị thế Pháp lý &amp; Chiến lược Đối ngoại
            </CardTitle>
            <Badge variant="outline" className="text-xs whitespace-nowrap shrink-0">
              Công nhận toàn cầu: {RECOGNITION_LABELS[diplomacy.recognitionLevel]}
            </Badge>
          </div>
          <CardDescription className="text-xs">
            Quản trị quan hệ với 6 quốc gia, gia nhập tổ chức quốc tế và hóa giải cấm vận.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-semibold">
              Chiến lược <CodexText text="[[hedging|Ngoại giao Cân bằng]]" />
            </div>
            <div className="text-muted-foreground">
              {diplomacy.hedging
                ? 'Đang kích hoạt: hưởng lợi từ nhiều khối nhưng không thể vào liên minh quân sự.'
                : 'Đang tắt: có thể chọn phe hoặc gia nhập Minh ước Phòng thủ.'}
            </div>
          </div>
          <Button
            size="sm"
            variant={diplomacy.hedging ? 'default' : 'outline'}
            onClick={() => {
              const res = toggleHedging();
              if (!res.ok) toast.error(res.error);
              else toast.success(diplomacy.hedging ? 'Đã tắt chiến lược Đi dây.' : 'Đã kích hoạt chiến lược Đi dây.');
            }}
          >
            {diplomacy.hedging ? 'Đang Đi dây (Tắt)' : 'Bật Đi dây'}
          </Button>
        </CardContent>
      </Card>

      {/* Cấm vận đang hiệu lực */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-serif">Quyền lực mềm &amp; Phòng vệ địa kinh tế</CardTitle>
          <CardDescription className="text-xs">Hallyu cần kiểm duyệt dưới 40%; Cool Japan tăng vị thế ngay nhưng tiêu tốn ngân khố mỗi quý.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 text-xs">
          <Button size="sm" variant={diplomacy.softPowerProgram === 'hallyu' ? 'default' : 'outline'} onClick={() => { const res = setSoftPowerProgram(diplomacy.softPowerProgram === 'hallyu' ? null : 'hallyu'); if (!res.ok) toast.error(res.error); else toast.success('Đã cập nhật chiến lược Hallyu.'); }}>
            Hallyu (+1 vị thế/quý, +0,5% thu ngân sách)
          </Button>
          <Button size="sm" variant={diplomacy.softPowerProgram === 'coolJapan' ? 'default' : 'outline'} onClick={() => { const res = setSoftPowerProgram(diplomacy.softPowerProgram === 'coolJapan' ? null : 'coolJapan'); if (!res.ok) toast.error(res.error); else toast.success('Đã cập nhật Quỹ Cool Japan.'); }}>
            Cool Japan (+4 vị thế; duy trì 0,4% thu ngân sách/quý)
          </Button>
          <Button size="sm" variant={diplomacy.antiCoercionInstrument ? 'default' : 'outline'} onClick={() => { const res = toggleAntiCoercionInstrument(); if (!res.ok) toast.error(res.error); else toast.success(diplomacy.antiCoercionInstrument ? 'Đã tắt Công cụ Chống Cưỡng ép.' : 'Đã kích hoạt Công cụ Chống Cưỡng ép; giảm 30% thiệt hại cấm vận kinh tế, công nghệ và IBN.'); }}>
            {diplomacy.antiCoercionInstrument ? 'Tắt Công cụ Chống Cưỡng ép' : 'Kích hoạt Công cụ Chống Cưỡng ép (-8 PC)'}
          </Button>
          <p className="w-full text-muted-foreground">Hallyu hiện {diplomacy.softPowerProgram === 'hallyu' ? 'đang hoạt động' : 'chưa hoạt động'}; Công cụ Chống Cưỡng ép {diplomacy.antiCoercionInstrument ? 'đang có hiệu lực' : 'đang tắt'}.</p>
        </CardContent>
      </Card>

      {/* Cấm vận đang hiệu lực */}
      {diplomacy.sanctions.length > 0 && (
        <Card className="border-red-500/50 bg-red-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-serif flex items-center gap-2 text-red-700 dark:text-red-300">
              <ShieldAlert className="h-4 w-4" />
              Lệnh Cấm vận Đang Hiệu lực ({diplomacy.sanctions.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {diplomacy.sanctions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded border bg-card p-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold">{SANCTION_LABELS[s.type]}</span>{' '}
                  <span className="text-muted-foreground">
                    từ {s.from.toUpperCase()} • {s.turnsLeft !== null ? `còn ${s.turnsLeft} Quý` : 'Vô thời hạn'}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => {
                    const res = negotiateSanctionRelief(s.id);
                    if (!res.ok) toast.error(res.error);
                    else toast.success('Đã đàm phán dỡ bỏ lệnh cấm vận.');
                  }}
                >
                  Đàm phán gỡ (-10 PC)
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 6 Quốc gia */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-serif flex items-center gap-2">
            <Handshake className="h-4 w-4 text-primary" />
            Quan hệ Song phương (6 Quốc gia)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {NATIONS.map((meta) => {
            const rel = diplomacy.nations[meta.id];
            if (!rel) return null;

            return (
              <div key={meta.id} className="rounded-md border p-3 text-xs space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{meta.name}</div>
                    <div className="text-[11px] text-muted-foreground">{meta.role}</div>
                  </div>
                    <Badge variant="outline" className="text-[10px] whitespace-nowrap shrink-0">
                      {RECOGNITION_LABELS[rel.recognition]}
                    </Badge>
                    {rel.partnershipTier && rel.partnershipTier !== 'normal' && (
                      <Badge
                        variant="secondary"
                        className="text-[10px] cursor-help"
                        title={PARTNERSHIP_TIER_BENEFITS[rel.partnershipTier].summary}
                      >
                        {PARTNERSHIP_TIER_BENEFITS[rel.partnershipTier].label}
                      </Badge>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-2 rounded bg-muted/40 p-2 text-[11px]">
                  <div>
                    Quan hệ:{' '}
                    <span className={`font-bold ${rel.relation < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {rel.relation > 0 ? `+${rel.relation}` : rel.relation}
                    </span>
                  </div>
                  <div>
                    Căng thẳng:{' '}
                    <span className={`font-bold ${rel.tension >= 60 ? 'text-red-600' : ''}`}>
                      {rel.tension}%
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 h-7 text-[11px]"
                    onClick={() => {
                      const res = improveNationRelation(meta.id);
                      if (!res.ok) toast.error(res.error);
                      else toast.success(`Đã cử phái đoàn tới ${meta.shortName}.`);
                    }}
                  >
                    Cải thiện (-5 PC)
                  </Button>
                  {rel.recognition !== 'deJure' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex-1 h-7 text-[11px]"
                      onClick={() => {
                        const res = requestNationRecognition(meta.id);
                        if (!res.ok) toast.error(res.error);
                        else toast.success(`Đã nâng cấp công nhận với ${meta.shortName}.`);
                      }}
                    >
                      Xin công nhận (-8 PC)
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Tổ chức quốc tế */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-serif flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            Tổ chức Quốc tế &amp; Liên minh
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {ORGANIZATIONS.map((org) => {
            const status = diplomacy.organizations[org.id]?.status ?? 'none';
            const isMember = status === 'member';

            return (
              <div key={org.id} className="rounded-md border p-3 text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">
                    {org.name} ({org.acronym})
                  </span>
                  <Badge variant={isMember ? 'success' : 'outline'} className="text-[10px]">
                    {isMember ? 'Thành viên' : 'Chưa gia nhập'}
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">{org.description}</p>
                <div className="text-[11px] space-y-0.5">
                  <div className="text-emerald-700 dark:text-emerald-400">Lợi ích: {org.benefits}</div>
                  <div className="text-amber-700 dark:text-amber-400">Đánh đổi: {org.tradeoffs}</div>
                </div>
                {!isMember ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full h-7 text-xs"
                    onClick={() => {
                      const res = applyOrganization(org.id);
                      if (!res.ok) toast.error(res.error);
                      else toast.success(`Đã gia nhập ${org.acronym}.`);
                    }}
                  >
                    Nộp đơn gia nhập (-{org.pcCost} PC)
                  </Button>
                ) : org.id === 'imf' ? (
                  <Button
                    size="sm"
                    variant="destructive"
                    className="w-full h-7 text-xs"
                    onClick={() => {
                      const res = requestImfBailout();
                      if (!res.ok) toast.error(res.error);
                      else toast.warning('Đã nhận gói cứu trợ ISF kèm Thắt lưng buộc bụng.');
                    }}
                  >
                    Vay cứu trợ ISF (Thắt lưng buộc bụng)
                  </Button>
                ) : null}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
