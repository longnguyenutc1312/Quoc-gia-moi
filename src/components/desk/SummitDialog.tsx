import { useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { playGavelSound, playSuccessChime, playUiClick } from '@/lib/sound';
import { NATIONS } from '@/data/nations';
import { TREATIES } from '@/data/treaties';
import {
  computeSidePaymentBonus,
  getRoleReactionMultiplier,
  getVisitPcCost,
  getVisitTreasuryCost,
  PARTNERSHIP_TIER_BENEFITS,
  type PartnershipTier,
} from '@/engine/diplomacy/summits';
import { clamp, round1 } from '@/engine/core/math';
import type { FactionId, TreatyId, TreatyStrategy } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

const FACTION_LABELS: Record<FactionId, string> = {
  military: 'Quân đội',
  bureaucracy: 'Quan liêu',
  oligarchs: 'Tài phiệt',
  labor: 'Công đoàn',
  middleClass: 'Tầng lớp Trung lưu',
  international: 'Nhóm Quốc tế',
};

const VISIT_LABELS = {
  working: 'Thăm làm việc',
  official: 'Thăm chính thức',
  state: 'Thăm cấp Nhà nước',
  multilateral: 'Thượng đỉnh Đa phương',
} as const;

const VISIT_INCREMENTS: Record<keyof typeof VISIT_LABELS, number> = {
  working: 3,
  official: 8,
  state: 16,
  multilateral: 6,
};

const TREATY_STRATEGIES: Record<TreatyStrategy, string> = {
  accept: 'Chấp nhận toàn bộ điều khoản',
  sideLetter: 'Đính kèm Thư phụ lục',
  tyingHands: 'Chiến thuật Tự trói tay',
};

const REACTION_TYPE_META = {
  counterPackage: { label: 'Gói Đối trọng lôi kéo', variant: 'secondary' as const },
  warningSanction: { label: 'Cảnh báo & Siết van', variant: 'destructive' as const },
  twoLevelEcho: { label: 'Hồi âm Dư luận', variant: 'warning' as const },
};

export function SummitDialog({ defaultOpen = false }: { defaultOpen?: boolean } = {}) {
  const game = useGameStore((s) => s.game);
  const [open, setOpen] = useState(defaultOpen);
  const [step, setStep] = useState(() =>
    defaultOpen && game?.diplomacy.pendingSummit
      ? { visit: 1, negotiation: 2, rivalReaction: 3, ratification: 4 }[game.diplomacy.pendingSummit.step]
      : 1,
  );

  if (!game) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) {
          setStep(
            game.diplomacy.pendingSummit
              ? { visit: 1, negotiation: 2, rivalReaction: 3, ratification: 4 }[game.diplomacy.pendingSummit.step]
              : 1,
          );
        }
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" className="font-semibold">
          Công du / Đón tiếp Nguyên thủ
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Hội nghị Công du &amp; Đàm phán Hiệp ước</DialogTitle>
          <DialogDescription>
            Đàm phán đồng thời trên bàn quốc tế và trước Quốc hội; hiệp ước chỉ có hiệu lực sau biểu quyết.
          </DialogDescription>
        </DialogHeader>
        <SummitDialogBody step={step} setStep={setStep} onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

export function SummitDialogBody({
  step: controlledStep,
  setStep: controlledSetStep,
  onClose,
}: {
  step?: number;
  setStep?: (step: number) => void;
  onClose?: () => void;
} = {}) {
  const game = useGameStore((s) => s.game);
  const start = useGameStore((s) => s.startSummit);
  const negotiate = useGameStore((s) => s.negotiateSummitTreaty);
  const reaction = useGameStore((s) => s.resolveSummitRivalReaction);
  const ratify = useGameStore((s) => s.ratifySummitTreaty);
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);
  const sfxVolume = useUiStore((s) => s.sfxVolume);

  const [localStep, setLocalStep] = useState(() =>
    game?.diplomacy.pendingSummit
      ? { visit: 1, negotiation: 2, rivalReaction: 3, ratification: 4 }[game.diplomacy.pendingSummit.step]
      : 1,
  );
  const step = controlledStep ?? localStep;
  const setStep = controlledSetStep ?? setLocalStep;

  const [nationId, setNationId] = useState('valeria');
  const [role, setRole] = useState<'outbound' | 'host'>('outbound');
  const [level, setLevel] = useState<keyof typeof VISIT_LABELS>('official');
  const [treatyId, setTreatyId] = useState<TreatyId>('regionalFortressFta');
  const [strategy, setStrategy] = useState<TreatyStrategy>('accept');
  const [payments, setPayments] = useState<Partial<Record<FactionId, number>>>({});
  const [showCounterPreview, setShowCounterPreview] = useState(false);

  if (!game) return null;

  const pending = game.diplomacy.pendingSummit;
  const treaty = TREATIES.find((t) => t.id === (pending?.treatyId ?? treatyId))!;
  const baseSupport = pending?.ratificationSupport ?? pending?.expectedSupport ?? game.macro.approval;
  const paymentTotal = Object.values(payments).reduce((a, b) => a + (b ?? 0), 0);
  const addedSupport = computeSidePaymentBonus(treaty.id, payments);
  const effectiveSupport = round1(clamp(baseSupport + addedSupport, 0, 100));

  const act = (result: { ok: boolean; error?: string }, success: string) => {
    if (!result.ok) toast.error(result.error);
    else {
      if (sfxEnabled) playUiClick(sfxVolume);
      toast.success(success);
    }
  };

  const begin = () => {
    const result = start(nationId, role, level);
    act(result, 'Đã khai mạc chuyến thăm và phát tín hiệu đối ngoại.');
    if (result.ok) {
      setStrategy('accept');
      setPayments({});
      setShowCounterPreview(false);
      setStep(2);
    }
  };

  const nextFromTreaty = () => {
    const result = negotiate(treatyId, strategy);
    act(result, 'Đã hoàn tất đàm phán quốc tế và ghi nhận công hàm đối thủ.');
    if (result.ok) {
      setShowCounterPreview(false);
      setStep(3);
    }
  };

  const nextReaction = () => {
    const result = reaction();
    act(result, 'Đã chuyển hồ sơ hiệp ước sang Quốc hội xem xét phê chuẩn.');
    if (result.ok) setStep(4);
  };

  const submitVote = (vote: 'for' | 'against', provisional = false) => {
    const result = ratify({ vote, sidePayments: payments, provisional });
    if (!result.ok) {
      toast.error(result.error);
    } else {
      if (sfxEnabled) {
        playGavelSound(sfxVolume);
        if (vote === 'for') {
          playSuccessChime(sfxVolume);
        }
      }
      toast.success(vote === 'against' && !provisional ? 'Đã rút lại hiệp ước trước biểu quyết.' : 'Đã xử lý hồ sơ phê chuẩn.');
      onClose?.();
      setStep(1);
      setPayments({});
    }
  };

  return (
    <>

        <div className="flex flex-wrap gap-2">
          {['Lễ tân & tín hiệu', 'Đàm phán điều khoản', 'Phản ứng đối thủ', 'Phê chuẩn Quốc hội'].map((label, i) => (
            <Badge key={label} variant={step === i + 1 ? 'default' : 'outline'}>
              {i + 1}. {label}
            </Badge>
          ))}
        </div>

        {step === 1 &&
          (() => {
            const selectedNationMeta = NATIONS.find((n) => n.id === nationId);
            const partnerRel = game.diplomacy.nations[nationId];
            const currentTier: PartnershipTier = partnerRel?.partnershipTier ?? 'normal';
            const currentTierInfo = PARTNERSHIP_TIER_BENEFITS[currentTier];
            const isFirstVisit = !game.diplomacy.firstVisitNationId;
            const visitPcCost = getVisitPcCost(level);
            const visitTreasuryCost = getVisitTreasuryCost(role, level);
            const baseIncrement = VISIT_INCREMENTS[level];
            const firstVisitBonus = isFirstVisit ? (level === 'multilateral' ? 7 : 12) : 0;
            const hostRelationBonus = role === 'host' ? 3 : 0;
            const totalRelationGain = baseIncrement * (isFirstVisit ? 2 : 1) + firstVisitBonus + hostRelationBonus;

            const unlockedTier: PartnershipTier | null =
              level === 'state' && currentTier !== 'csp'
                ? 'csp'
                : level === 'official' && currentTier === 'normal'
                  ? 'comprehensive'
                  : null;

            const rivalId =
              nationId === 'valeria'
                ? 'korsakov'
                : nationId === 'korsakov'
                  ? 'valeria'
                  : Object.keys(game.diplomacy.nations).find((id) => id !== nationId && ['valeria', 'korsakov'].includes(id));
            const rivalName = NATIONS.find((n) => n.id === rivalId)?.shortName ?? 'cường quốc đối trọng';
            const roleScale = getRoleReactionMultiplier(role);
            const firstVisitRivalPenalty = round1((level === 'state' ? 16 : 8) * roleScale);

            return (
              <section className="space-y-3">
                <h3 className="font-semibold">Bước 1 — Chọn đoàn thăm viếng &amp; nghi thức ngoại giao</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  <label className="space-y-1 text-sm">
                    Quốc gia
                    <select className="w-full rounded border bg-background p-2" value={nationId} onChange={(e) => setNationId(e.target.value)}>
                      {NATIONS.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 text-sm">
                    Vai trò
                    <select className="w-full rounded border bg-background p-2" value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
                      <option value="outbound">Công du (Bay sang nước đối tác)</option>
                      <option value="host">Đón tiếp (Mời sang thủ đô mình)</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-sm">
                    Cấp độ chuyến thăm
                    <select className="w-full rounded border bg-background p-2" value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>
                      {Object.entries(VISIT_LABELS).map(([id, name]) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* So sánh nhanh Công du vs Đón tiếp */}
                <div className="grid gap-2 rounded-md border bg-muted/20 p-2.5 text-[11px] md:grid-cols-2">
                  <div className={`rounded border p-2 ${role === 'outbound' ? 'border-primary/60 bg-primary/5' : 'border-border/60 bg-background/50'}`}>
                    <div className="font-semibold text-foreground">Công du (Bay sang nước đối tác)</div>
                    <p className="text-muted-foreground">
                      Ngân sách lễ tân thấp (0–1 tỷ), giảm 20% cường độ phản ứng từ đối thủ, thiên về đàm phán thực dụng.
                    </p>
                  </div>
                  <div className={`rounded border p-2 ${role === 'host' ? 'border-primary/60 bg-primary/5' : 'border-border/60 bg-background/50'}`}>
                    <div className="font-semibold text-foreground">Đón tiếp (Mời nguyên thủ sang thủ đô)</div>
                    <p className="text-muted-foreground">
                      Chi thêm lễ tân (+2 tỷ Chính thức, +4 tỷ Cấp Nhà nước), thưởng +3 Quan hệ, +2 Vị thế Quốc tế, +2 Tín nhiệm nội địa; đối thủ phản ứng mạnh hơn +25%.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {/* Khối 1: Hồ sơ Đối tác đang chọn */}
                  <div className="rounded-md border bg-muted/30 p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">Hồ sơ Đối tác: {selectedNationMeta?.shortName ?? nationId}</span>
                      <Badge variant="outline" className="text-[10px] whitespace-nowrap shrink-0">
                        {currentTierInfo.label}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      <strong>Ưu đãi bậc hiện tại:</strong> {currentTierInfo.summary}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded bg-background/70 px-2 py-1.5">
                        <div className="text-[10px] text-muted-foreground">Quan hệ hiện tại</div>
                        <div className={`font-bold ${(partnerRel?.relation ?? 0) < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                          {(partnerRel?.relation ?? 0) > 0 ? `+${partnerRel?.relation}` : (partnerRel?.relation ?? 0)}
                        </div>
                      </div>
                      <div className="rounded bg-background/70 px-2 py-1.5">
                        <div className="text-[10px] text-muted-foreground">Mức căng thẳng</div>
                        <div className={`font-bold ${(partnerRel?.tension ?? 0) >= 60 ? 'text-rose-600 dark:text-rose-400' : 'text-foreground'}`}>
                          {partnerRel?.tension ?? 0}%
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-0.5">
                      <span className="text-muted-foreground">Thăm cấp Nhà nước:</span>
                      <Badge variant={partnerRel?.stateVisitUsed ? 'warning' : 'secondary'} className="text-[10px]">
                        {partnerRel?.stateVisitUsed ? 'Đã sử dụng trong nhiệm kỳ' : 'Chưa sử dụng'}
                      </Badge>
                    </div>
                  </div>

                  {/* Khối 2: Dự kiến Chi phí & Hiệu quả */}
                  <div className="rounded-md border bg-muted/30 p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">Dự kiến Chi phí &amp; Hiệu quả</span>
                      {isFirstVisit && (
                        <Badge variant="default" className="text-[10px] whitespace-nowrap shrink-0">
                          Chuyến công du đầu tiên
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-300">
                        Chi phí: {visitPcCost} Vốn Chính trị • {visitTreasuryCost} tỷ Ngân sách
                      </span>
                      <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                        Quan hệ +{totalRelationGain}
                      </span>
                      {role === 'host' ? (
                        <>
                          <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                            Vị thế QT +2
                          </span>
                          <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                            Tín nhiệm +2
                          </span>
                          <span className="rounded border border-rose-500/35 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-700 dark:text-rose-300">
                            Phản ứng đối thủ +25%
                          </span>
                        </>
                      ) : (
                        <span className="rounded border border-sky-500/35 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 dark:text-sky-300">
                          Phản ứng đối thủ -20%
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-foreground">
                      • <strong>Nâng bậc đối tác:</strong>{' '}
                      {unlockedTier
                        ? `Mở nâng bậc ${PARTNERSHIP_TIER_BENEFITS[unlockedTier].label} (${PARTNERSHIP_TIER_BENEFITS[unlockedTier].summary})`
                        : currentTier === 'csp' && level === 'state'
                          ? 'Đã ở bậc cao nhất (Đối tác Chiến lược Toàn diện)'
                          : 'Không nâng bậc đối tác'}
                    </div>
                    {isFirstVisit ? (
                      game.diplomacy.doctrine === 'bamboo' ? (
                        <div className="rounded border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-[10px] text-emerald-700 dark:text-emerald-300">
                          Học thuyết Tự chủ Không liên kết giúp tránh phản ứng trừ quan hệ từ {rivalName} trong chuyến công du đầu tiên.
                        </div>
                      ) : (
                        <div className="rounded border border-rose-500/35 bg-rose-500/10 px-2 py-1 text-[10px] text-rose-700 dark:text-rose-300">
                          <strong>Cảnh báo phản ứng đối thủ:</strong> Đây là chuyến công du đầu tiên — {rivalName} sẽ giảm{' '}
                          <strong>{firstVisitRivalPenalty} điểm Quan hệ</strong> do tín hiệu định hướng chiến lược.
                        </div>
                      )
                    ) : (
                      <div className="rounded border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-800 dark:text-amber-300">
                        <strong>Phản ứng đối thủ:</strong> {rivalName} sẽ tự động phản hồi ngay sau khi bạn chốt điều khoản ở Bước 2.
                      </div>
                    )}
                  </div>
                </div>

                {/* Bảng tóm tắt 4 Bậc Đối tác */}
                <div className="rounded-md border bg-muted/20 p-2.5 text-[11px] space-y-1">
                  <div className="font-semibold text-foreground">Quyền lợi thực tế theo Bậc Đối tác</div>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {(['normal', 'comprehensive', 'strategic', 'csp'] as PartnershipTier[]).map((tierKey) => (
                      <div key={tierKey} className={tierKey === currentTier ? 'font-medium text-primary' : 'text-muted-foreground'}>
                        • <strong>{PARTNERSHIP_TIER_BENEFITS[tierKey].label}:</strong> {PARTNERSHIP_TIER_BENEFITS[tierKey].summary}
                      </div>
                    ))}
                  </div>
                </div>

                <Button onClick={begin}>Khai mạc chuyến thăm</Button>
              </section>
            );
          })()}

        {step === 2 &&
          (() => {
            const currentApproval = Math.round(game.macro.approval);
            const tyingHandsDisabled = game.macro.approval >= 55;
            const scale = strategy === 'sideLetter' ? 0.75 : 1;
            const scaledGdp = round1(treaty.benefit.gdpGrowth * scale);
            const scaledTreasury = round1(treaty.benefit.treasury * scale);
            const scaledCombat = round1(treaty.benefit.combatPower * scale);
            const scaledDiplomacy = round1(treaty.benefit.diplomacy * scale);
            const scaledRuleOfLaw = round1(treaty.benefit.ruleOfLaw * scale);

            const isTermRemoved = (term: string, idx: number) => {
              if (strategy !== 'sideLetter') return false;
              const directMatch = treaty.sideLetterRemoves.some((r) => term.toLowerCase().includes(r.toLowerCase()));
              if (directMatch) return true;
              const anyDirect = treaty.terms.some((t) =>
                treaty.sideLetterRemoves.some((r) => t.toLowerCase().includes(r.toLowerCase())),
              );
              return !anyDirect && idx === treaty.terms.length - 1;
            };

            return (
              <section className="space-y-3">
                <h3 className="font-semibold">Bước 2 — Đàm phán gói hợp tác cấp 1</h3>
                <label className="block space-y-1 text-sm">
                  Mẫu hiệp ước
                  <select className="w-full rounded border bg-background p-2" value={treatyId} onChange={(e) => setTreatyId(e.target.value as TreatyId)}>
                    {TREATIES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.field})
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid gap-3 md:grid-cols-2">
                  {/* Hộp xanh: Lợi ích nhận được */}
                  <div className="rounded border border-emerald-500/50 bg-emerald-500/5 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <b className="text-emerald-700 dark:text-emerald-400">Lợi ích nhận được</b>
                      {strategy === 'sideLetter' && (
                        <Badge variant="warning" className="text-[10px]">
                          -25% ưu đãi (Thư phụ lục)
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm">{treaty.immediateBenefit}</p>
                    <p className="text-xs text-muted-foreground">{treaty.periodicBenefit}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {scaledGdp !== 0 && (
                        <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
                          GDP +{scaledGdp}%/năm
                        </span>
                      )}
                      {scaledTreasury !== 0 && (
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                            scaledTreasury > 0
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                              : 'border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          Ngân khố {scaledTreasury > 0 ? `+${scaledTreasury}` : scaledTreasury} tỷ/quý
                        </span>
                      )}
                      {scaledCombat !== 0 && (
                        <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
                          Quân sự +{scaledCombat}
                        </span>
                      )}
                      {scaledDiplomacy !== 0 && (
                        <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
                          Vị thế QT +{scaledDiplomacy}
                        </span>
                      )}
                      {scaledRuleOfLaw !== 0 && (
                        <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
                          Pháp quyền +{scaledRuleOfLaw}
                        </span>
                      )}
                      {strategy === 'tyingHands' && (
                        <span className="rounded border border-sky-500/40 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800 dark:text-sky-300">
                          +10% Tập thắng phê chuẩn
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Hộp cam: Điều khoản ràng buộc */}
                  <div className="rounded border border-orange-500/50 bg-orange-500/5 p-3 space-y-2">
                    <b className="text-orange-700 dark:text-orange-400">Điều khoản ràng buộc</b>
                    <ul className="list-disc pl-4 text-sm space-y-1">
                      {treaty.terms.map((term, idx) => {
                        const removed = isTermRemoved(term, idx);
                        return (
                          <li key={term} className={removed ? 'line-through opacity-60 text-muted-foreground' : ''}>
                            {term}
                            {removed && (
                              <span className="ml-1.5 inline-block rounded bg-emerald-500/15 px-1 py-0.5 text-[10px] font-medium text-emerald-700 no-underline dark:text-emerald-300">
                                Đã gỡ
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="rounded border border-orange-500/40 bg-orange-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-orange-800 dark:text-orange-300">
                        Ngưỡng phê chuẩn: {treaty.ratificationThreshold}%
                      </span>
                      <span className="rounded border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-800 dark:text-rose-300">
                        Tác động đối thủ: {treaty.rivalEffect}
                      </span>
                      <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                        Rà soát: {treaty.reviewTurns} Quý
                      </span>
                    </div>
                  </div>
                </div>

                {/* Phản ứng dự kiến của 6 Nhóm lợi ích */}
                <div className="rounded-md border bg-muted/20 p-2.5 space-y-1.5">
                  <div className="text-xs font-semibold">Phản ứng dự kiến của 6 Nhóm lợi ích tại Quốc hội</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.entries(FACTION_LABELS) as [FactionId, string][]).map(([fid, label]) => {
                      const val = treaty.factionReactions[fid];
                      const cls =
                        val > 0
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                          : val < 0
                            ? 'border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-300'
                            : 'border-border bg-muted text-muted-foreground';
                      return (
                        <span key={fid} className={`rounded border px-2 py-0.5 text-[11px] font-medium ${cls}`}>
                          {label} {val > 0 ? `+${val}` : val}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold">Chiến thuật mặc cả</legend>
                  {(Object.entries(TREATY_STRATEGIES) as [TreatyStrategy, string][]).map(([id, label]) => {
                    const isDisabled = id === 'tyingHands' && tyingHandsDisabled;
                    return (
                      <label
                        key={id}
                        className={`flex items-start gap-2 rounded border p-2 text-sm ${
                          isDisabled ? 'cursor-not-allowed opacity-60 bg-muted/40' : 'cursor-pointer hover:bg-muted/20'
                        }`}
                      >
                        <input
                          type="radio"
                          name="treaty-strategy"
                          disabled={isDisabled}
                          checked={strategy === id}
                          onChange={() => setStrategy(id)}
                        />
                        <span className="space-y-0.5">
                          <span className="font-medium">{label}</span>
                          <span className="block text-xs text-muted-foreground">
                            {id === 'accept' && 'Nhận đủ 100% lợi ích cùng toàn bộ điều khoản ràng buộc.'}
                            {id === 'sideLetter' && `Gỡ "${treaty.sideLetterRemoves[0] ?? 'một điều khoản ràng buộc'}", giảm 25% ưu đãi và +4% Tập thắng phê chuẩn.`}
                            {id === 'tyingHands' &&
                              (tyingHandsDisabled
                                ? `Hiện ủng hộ Quốc hội đạt ${currentApproval}% (≥55%), đối phương biết bạn không bị trói tay.`
                                : `Hiện ủng hộ Quốc hội đạt ${currentApproval}% (<55%) — đối phương nhượng bộ +10% Tập thắng phê chuẩn.`)}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
                <Button onClick={nextFromTreaty}>Hoàn tất đàm phán quốc tế</Button>
              </section>
            );
          })()}

        {step === 3 &&
          (() => {
            const rivalId = pending?.rivalNationId;
            const rivalMeta = NATIONS.find((n) => n.id === rivalId);
            const rivalName = rivalMeta?.name ?? 'Siêu cường đối trọng';
            const rivalShort = rivalMeta?.shortName ?? 'Đối thủ';
            const rType = pending?.rivalReactionType ?? 'twoLevelEcho';
            const typeMeta = REACTION_TYPE_META[rType];
            const relDelta = pending?.rivalRelationDelta ?? 0;
            const supDelta = pending?.rivalSupportDelta ?? 0;

            return (
              <section className="space-y-3">
                <h3 className="font-semibold">Bước 3 — Phản ứng dây chuyền &amp; Công hàm Ngoại giao</h3>
                <div className="rounded-md border bg-muted/25 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Công hàm Ngoại giao chính thức</div>
                      <div className="font-semibold text-sm">{rivalName}</div>
                    </div>
                    <Badge variant={typeMeta.variant}>{typeMeta.label}</Badge>
                  </div>

                  <p className="text-sm leading-relaxed">
                    {pending?.rivalResponse ?? 'Đối thủ đang theo dõi sát sao thỏa thuận vừa ký kết và điều chỉnh lập trường ngoại giao.'}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`rounded border px-2 py-1 text-xs font-semibold ${
                        relDelta >= 0
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      Quan hệ {rivalShort} {relDelta >= 0 ? `+${relDelta}` : relDelta}
                    </span>
                    <span
                      className={`rounded border px-2 py-1 text-xs font-semibold ${
                        supDelta >= 0
                          ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      Tập thắng Quốc hội {supDelta >= 0 ? `+${supDelta}%` : `${supDelta}%`}
                    </span>
                  </div>

                  {rType === 'counterPackage' && (
                    <div className="space-y-2 rounded border border-sky-500/35 bg-sky-500/5 p-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sky-800 dark:text-sky-300">
                          {rivalShort} đề xuất Gói Đối trọng giữ cân bằng khu vực
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() => setShowCounterPreview((prev) => !prev)}
                        >
                          {showCounterPreview ? 'Ẩn chi tiết gói đối trọng' : 'Xem tác động gói đối trọng'}
                        </Button>
                      </div>
                      {showCounterPreview && (
                        <p className="text-muted-foreground">
                          Việc đối thủ tung gói lôi kéo giúp hạ nhiệt căng thẳng (+5 Quan hệ {rivalShort}), giữ nguyên Tập thắng phê chuẩn tại Quốc hội (0% thiệt hại) và củng cố thế cân bằng đa phương.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <Button onClick={nextReaction}>Chuyển sang Quốc hội phê chuẩn →</Button>
              </section>
            );
          })()}

        {step === 4 &&
          (() => {
            const enoughVotes = effectiveSupport >= treaty.ratificationThreshold;

            return (
              <section className="space-y-3">
                <h3 className="font-semibold">Bước 4 — Phê chuẩn tại Quốc hội</h3>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span>Tập thắng phê chuẩn</span>
                    <div className="flex items-center gap-2">
                      <b>
                        {effectiveSupport.toFixed(0)}% / ngưỡng {treaty.ratificationThreshold}%
                      </b>
                      <Badge variant={enoughVotes ? 'success' : 'destructive'} className="text-[11px]">
                        {enoughVotes ? 'Đủ phiếu thông qua' : 'Không đủ phiếu — Sẽ bị bác bỏ'}
                      </Badge>
                    </div>
                  </div>
                  <div className="h-3 overflow-hidden rounded bg-muted">
                    <div
                      className={`h-full transition-all ${enoughVotes ? 'bg-emerald-600' : 'bg-rose-600'}`}
                      style={{ width: `${effectiveSupport}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  Quốc hội chỉ biểu quyết thông qua hoặc bác bỏ toàn văn hiệp ước đã ký. Bạn có thể chi ngân sách đền bù cho các nhóm lợi ích chịu thiệt để mở rộng tập thắng.
                </p>

                <div className="grid gap-2 md:grid-cols-2">
                  {(Object.entries(FACTION_LABELS) as [FactionId, string][]).map(([id, label]) => {
                    const reactionScore = treaty.factionReactions[id];
                    const badgeVariant = reactionScore > 0 ? 'success' : reactionScore < 0 ? 'destructive' : 'secondary';
                    const attitudeText =
                      reactionScore > 0
                        ? `Ủng hộ (+${reactionScore})`
                        : reactionScore < 0
                          ? `Phản đối (${reactionScore})`
                          : 'Trung lập (0)';

                    return (
                      <label key={id} className="flex items-center justify-between gap-2 rounded border p-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{label}</span>
                          <Badge variant={badgeVariant} className="text-[10px]">
                            {attitudeText}
                          </Badge>
                        </div>
                        <select
                          className="rounded border bg-background p-1"
                          value={payments[id] ?? 0}
                          onChange={(e) => setPayments({ ...payments, [id]: Number(e.target.value) })}
                        >
                          <option value={0}>Không đền bù</option>
                          <option value={2}>2 tỷ</option>
                          <option value={4}>4 tỷ</option>
                          <option value={8}>8 tỷ</option>
                        </select>
                      </label>
                    );
                  })}
                </div>

                <p className="text-xs font-medium text-foreground">
                  Tổng ngân sách đền bù nhóm chịu thiệt: {paymentTotal} tỷ (kéo thêm +{addedSupport.toFixed(1)}% Tập thắng)
                </p>

                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => submitVote('for')}>
                      Đưa ra Quốc hội biểu quyết ({enoughVotes ? 'Đủ phiếu' : 'Thiếu phiếu'})
                    </Button>
                    <Button variant="outline" onClick={() => submitVote('against')}>
                      Rút lại hiệp ước
                    </Button>
                    <Button variant={enoughVotes ? 'outline' : 'destructive'} onClick={() => submitVote('against', true)}>
                      Áp dụng tạm thời bằng Sắc lệnh
                    </Button>
                  </div>
                  <p className="text-[11px] text-rose-700 dark:text-rose-400">
                    Lưu ý Sắc lệnh tạm thời: Trừ Ổn định &amp; Pháp quyền, có nguy cơ Tòa án Hiến pháp đình chỉ.
                  </p>
                </div>
              </section>
            );
          })()}
    </>
  );
}
