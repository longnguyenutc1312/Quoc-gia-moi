import { useState } from 'react';
import {
  AlertTriangle,
  Crown,
  Flame,
  HelpCircle,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Minister, MinistryId } from '@/types';
import { IDEOLOGY_LABELS, MINISTRY_MAP } from '@/data';
import { ensureCabinetState, getAvailableCandidates } from '@/engine/cabinet/appoint';
import { computeMinisterEfficiency } from '@/engine/cabinet/efficiency';
import { useGameStore } from '@/store/useGameStore';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const MINISTRY_ORDER: MinistryId[] = ['finance', 'interior', 'defense', 'justice', 'foreign'];

function getEfficiencyBadgeTone(eff: number): string {
  if (eff >= 1.2) return 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border-emerald-600/30';
  if (eff < 0.9) return 'bg-rose-600/15 text-rose-700 dark:text-rose-300 border-rose-600/30';
  return 'bg-amber-600/15 text-amber-700 dark:text-amber-300 border-amber-600/30';
}

function getRiskLabel(minister: Minister, approval: number): string | null {
  if (minister.ministry === 'defense' && minister.loyalty < 20 && minister.ambition >= 7) {
    return 'Nguy cơ Đảo chính Quân sự cực cao';
  }
  if (
    (minister.ministry === 'finance' || minister.ministry === 'foreign') &&
    minister.loyalty < 20 &&
    minister.ambition >= 8 &&
    approval < 40
  ) {
    return 'Nguy cơ Tách đảng & Bất tín nhiệm';
  }
  if (minister.loyalty < 20) return 'Sắp họp báo từ chức công khai';
  if (minister.loyalty < 35 && minister.ambition >= 6) return 'Nguy cơ rò rỉ hồ sơ mật';
  return null;
}

export function CabinetPanel() {
  const game = useGameStore((s) => s.game);
  const appointCabinetMinister = useGameStore((s) => s.appointCabinetMinister);
  const dismissCabinetMinister = useGameStore((s) => s.dismissCabinetMinister);
  const setAntiCorruptionModel = useGameStore((s) => s.setAntiCorruptionModel);
  const toggleCompetitiveCivilPay = useGameStore((s) => s.toggleCompetitiveCivilPay);
  const [selectedMinistry, setSelectedMinistry] = useState<MinistryId | null>(null);

  if (!game) return null;

  const cabinet = ensureCabinetState(game);
  const isParliamentary = game.setup.regime === 'parliamentary';
  const partiesMap = Object.fromEntries(
    game.legislature.parliament.parties.map((p) => [p.id, p]),
  );

  const handleAppoint = (ministry: MinistryId, candidateId: string, candidateName: string) => {
    const res = appointCabinetMinister(ministry, candidateId);
    if (!res.ok) {
      toast.error(res.error ?? 'Không thể bổ nhiệm Bộ trưởng.');
      return;
    }
    toast.success(
      `Đã bổ nhiệm ${candidateName} làm Bộ trưởng ${MINISTRY_MAP[ministry].shortName} (-2 PC, cập nhật hiệu suất Bộ).`,
    );
    setSelectedMinistry(null);
  };

  const handleDismiss = (ministry: MinistryId, mode: 'normal' | 'scapegoat', ministerName: string) => {
    const res = dismissCabinetMinister(ministry, mode);
    if (!res.ok) {
      toast.error(res.error ?? 'Không thể miễn nhiệm Bộ trưởng.');
      return;
    }
    if (mode === 'scapegoat') {
      toast.warning(
        `Đã sa thải Vật tế thần ${ministerName}: giảm 50% nhiệt bê bối, -12 Trung thành các Bộ trưởng khác.`,
      );
    } else {
      toast.info(
        `Đã miễn nhiệm ${ministerName} (-5 PC, -8 Trung thành các Bộ trưởng khác) và bổ nhiệm người thay thế.`,
      );
    }
  };

  const modalCandidates = selectedMinistry ? getAvailableCandidates(game, selectedMinistry) : [];
  const modalCurrent = selectedMinistry ? cabinet.ministers[selectedMinistry] : null;
  const hasScandal = game.hidden.scandalHeat > 0;
  const stateCapture = Math.max(0, Math.min(100, game.bureaucracy.stateCapture ?? 20));
  const stateCaptureStatus =
    stateCapture < 35
      ? {
          label: 'An toàn',
          textClass: 'text-emerald-600 dark:text-emerald-400',
          barClass: 'bg-emerald-500',
        }
      : stateCapture <= 65
        ? {
            label: 'Đáng ngại',
            textClass: 'text-amber-600 dark:text-amber-400',
            barClass: 'bg-amber-500',
          }
        : {
            label: 'Tham nhũng hợp pháp hóa — Giảm 50% hiệu quả thanh tra',
            textClass: 'text-rose-600 dark:text-rose-400',
            barClass: 'bg-rose-500',
          };
  const antiCorruptionModel = game.bureaucracy.antiCorruptionModel ?? 'none';
  const antiCorruptionOptions = [
    { id: 'none', label: 'Không có', description: 'Không thiết lập mô hình kiểm soát tham nhũng độc lập.' },
    { id: 'topDown', label: 'Từ trên xuống', description: 'Lãnh đạo hành pháp chỉ đạo thanh tra và xử lý tham nhũng.' },
    { id: 'independentAca', label: 'Cơ quan Chống tham nhũng Độc lập', description: 'Cơ quan chống tham nhũng độc lập điều tra và giám sát.' },
    { id: 'capturedAca', label: 'Ủy ban bị thao túng', description: 'Cơ quan chống tham nhũng bị nhóm lợi ích chi phối.' },
  ] as const;

  return (
    <TooltipProvider delayDuration={150}>
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <CardTitle className="flex items-center gap-2 font-serif text-base">
                    <Users className="h-4 w-4 text-primary" />
                    Hội đồng Bộ trưởng
                  </CardTitle>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label="Công thức tính hiệu suất Bộ trưởng"
                        className="inline-flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus:outline-none"
                      >
                        <HelpCircle className="h-4 w-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      Công thức: Hiệu suất = 0,5 + Năng lực / 10 − 0,3 × Tham nhũng
                    </TooltipContent>
                  </Tooltip>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Hiệu suất điều hành của từng Bộ trưởng tác động trực tiếp lên thu thuế, hiệu lực
                  chính sách, sức chiến đấu và cải cách pháp quyền.
                </p>
              </div>
              {cabinet.recentScapegoatPenaltyTurns > 0 && (
                <Badge variant="destructive" className="text-[11px]">
                  Dư chấn Vật tế thần ({cabinet.recentScapegoatPenaltyTurns} Quý)
                </Badge>
              )}
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-base">Liêm chính hành chính</CardTitle>
            <p className="text-xs text-muted-foreground">Giảm sự chi phối của lợi ích tư và củng cố năng lực công vụ.</p>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <section aria-labelledby="state-capture-title" className="space-y-2 rounded-md border bg-muted/30 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 id="state-capture-title" className="font-semibold">
                    <CodexText text="[[thau_tom_nha_nuoc|Mức độ Thâu tóm Nhà nước]]" />
                  </h3>
                  <p className="text-[10px] text-muted-foreground">Tỷ lệ bộ máy công quyền bị lợi ích chính trị hoặc tư nhân chi phối.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-semibold ${stateCaptureStatus.textClass}`}>
                    {stateCaptureStatus.label}
                  </span>
                  <span className="font-mono font-bold tabular-nums">{Math.round(stateCapture)}%</span>
                </div>
              </div>
              <Progress
                value={stateCapture}
                aria-label="Mức độ Thâu tóm Nhà nước"
                className="h-2"
                indicatorClassName={stateCaptureStatus.barClass}
              />
              <p className="text-[10px] leading-snug text-muted-foreground">
                Tự tăng khi chỉ định thầu độc quyền hoặc để tài phiệt chi phối; giảm bền vững bằng Cơ quan Chống Tham nhũng Độc lập và minh bạch hóa.
              </p>
            </section>

            <section aria-labelledby="anti-corruption-title" className="space-y-2">
              <div>
                <h3 id="anti-corruption-title" className="font-semibold">Mô hình chống tham nhũng</h3>
                <p className="text-[10px] text-muted-foreground">Chọn cơ chế giám sát và thực thi liêm chính công vụ.</p>
              </div>
              <div role="group" aria-label="Mô hình chống tham nhũng" className="grid gap-2 sm:grid-cols-2">
                {antiCorruptionOptions.map((option) => (
                  <button key={option.id} type="button" aria-pressed={antiCorruptionModel === option.id} onClick={() => setAntiCorruptionModel(option.id)} className={`rounded-md border p-2.5 text-left transition ${antiCorruptionModel === option.id ? 'border-primary bg-primary/10' : 'hover:bg-muted/50'}`}>
                    <span className="text-[11px] font-semibold">{option.label}</span>
                    <span className="mt-1 block text-[10px] leading-snug text-muted-foreground">{option.description}</span>
                  </button>
                ))}
              </div>
            </section>

            <button type="button" role="switch" aria-checked={Boolean(game.bureaucracy.competitiveCivilPay)} onClick={() => toggleCompetitiveCivilPay()} className="flex w-full items-center justify-between gap-3 rounded-md border p-3 text-left hover:bg-muted/40">
              <span>
                <span className="block font-semibold">Lương công chức cạnh tranh</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">Trả lương tương xứng để thu hút nhân tài và hạn chế động cơ nhận hối lộ.</span>
              </span>
              <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${game.bureaucracy.competitiveCivilPay ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}>
                {game.bureaucracy.competitiveCivilPay ? 'Đang áp dụng' : 'Chưa áp dụng'}
              </span>
            </button>
          </CardContent>
        </Card>

      <div className="grid gap-3 md:grid-cols-2">
        {MINISTRY_ORDER.map((mId) => {
          const minister = cabinet.ministers[mId];
          const meta = MINISTRY_MAP[mId];
          const eff = computeMinisterEfficiency(minister);
          const risk = getRiskLabel(minister, game.macro.approval);
          const party = minister.partyId ? partiesMap[minister.partyId] : undefined;
          const isCoalitionBind = Boolean(isParliamentary && party && party.inGovernment && !party.isPlayer);

          return (
            <Card key={mId} className="flex flex-col justify-between">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      {meta.name}
                    </div>
                    <CardTitle className="font-serif text-base mt-0.5">{minister.name}</CardTitle>
                  </div>
                  <Badge variant="outline" className={`font-mono text-xs shrink-0 ${getEfficiencyBadgeTone(eff)}`}>
                    Hiệu suất: ×{eff.toFixed(2).replace('.', ',')}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <Badge variant="secondary" className="text-[10px]">
                    {IDEOLOGY_LABELS[minister.ideology]}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    Nhiệm kỳ: {minister.tenureTurns} Quý
                  </Badge>
                  {isCoalitionBind && party && (
                    <Badge variant="destructive" className="gap-1 text-[10px]">
                      <Crown className="h-3 w-3" />
                      Liên minh: {party.name}
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-3 text-xs">
                <p className="text-muted-foreground leading-relaxed">{minister.bio}</p>

                <div className="grid grid-cols-2 gap-2.5 rounded-md border bg-muted/30 p-2.5">
                  <div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">Trung thành</span>
                      <span className="font-semibold">{Math.round(minister.loyalty)}%</span>
                    </div>
                    <Progress value={minister.loyalty} className="h-1.5 mt-1" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">Tham vọng</span>
                      <span className="font-semibold">{minister.ambition}/10</span>
                    </div>
                    <Progress value={minister.ambition * 10} className="h-1.5 mt-1" />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">Năng lực:</span>
                    <span className="font-bold">{minister.competence}/10</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">Tham nhũng cá nhân:</span>
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      {minister.corrupt}%
                    </span>
                  </div>
                </div>

                {risk && (
                  <div className="flex items-center gap-1.5 rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    {risk}
                  </div>
                )}

                {isCoalitionBind && (
                  <div className="flex items-center gap-1.5 rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-300">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    Chính thể Đại nghị: Sa thải/thay thế nhân sự liên minh sẽ làm tan vỡ Chính phủ ngay lập tức.
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 flex-1 gap-1 px-2 text-[11px] whitespace-nowrap"
                    title="Thay Bộ trưởng mới (-2 PC, thay đổi hiệu suất & phe phái)"
                    onClick={() => setSelectedMinistry(mId)}
                  >
                    <RefreshCw className="h-3 w-3 shrink-0" />
                    <span>Bổ nhiệm</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 flex-1 gap-1 px-2 text-[11px] whitespace-nowrap"
                    title="Miễn nhiệm Bộ trưởng (-5 PC, -8 Trung thành các Bộ trưởng còn lại)"
                    onClick={() => handleDismiss(mId, 'normal', minister.name)}
                  >
                    <UserMinus className="h-3 w-3 shrink-0" />
                    <span>Sa thải</span>
                  </Button>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="inline-flex flex-1">
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={!hasScandal}
                          className="h-7 w-full gap-1 px-2 text-[11px] whitespace-nowrap"
                          onClick={() => handleDismiss(mId, 'scapegoat', minister.name)}
                        >
                          <Flame className="h-3 w-3 shrink-0" />
                          <span>Vật tế thần</span>
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      {hasScandal
                        ? 'Giảm 50% nhiệt bê bối nhưng trừ -12 Trung thành của 4 Bộ trưởng còn lại.'
                        : 'Hiện chưa có bê bối nào (Nhiệt bê bối = 0) để dùng vật tế thần.'}
                    </TooltipContent>
                  </Tooltip>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={selectedMinistry !== null} onOpenChange={(open) => !open && setSelectedMinistry(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif">
              Bổ nhiệm {selectedMinistry ? MINISTRY_MAP[selectedMinistry].name : ''}
            </DialogTitle>
            <DialogDescription>
              Đương nhiệm: <strong>{modalCurrent?.name}</strong> (Hiệu suất ×
              {computeMinisterEfficiency(modalCurrent).toFixed(2).replace('.', ',')}). Chọn ứng viên mới từ danh sách
              nhân sự cấp cao:
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {modalCandidates.map((cand) => {
              const eff = computeMinisterEfficiency(cand);
              return (
                <div
                  key={cand.id}
                  className="rounded-lg border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif font-semibold text-sm">{cand.name}</span>
                      <Badge variant="secondary" className="text-[10px]">
                        {IDEOLOGY_LABELS[cand.ideology]}
                      </Badge>
                      <Badge variant="outline" className={`font-mono text-[10px] ${getEfficiencyBadgeTone(eff)}`}>
                        Hiệu suất: ×{eff.toFixed(2).replace('.', ',')}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{cand.bio}</p>
                    <div className="flex flex-wrap gap-3 text-[11px] text-muted-foreground pt-0.5">
                      <span>Năng lực: <strong className="text-foreground">{cand.competence}/10</strong></span>
                      <span>Trung thành: <strong className="text-foreground">{cand.loyalty}%</strong></span>
                      <span>Tham vọng: <strong className="text-foreground">{cand.ambition}/10</strong></span>
                      <span>Tham nhũng: <strong className="text-rose-600 dark:text-rose-400">{cand.corrupt}%</strong></span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="gap-1 shrink-0"
                    onClick={() =>
                      selectedMinistry && handleAppoint(selectedMinistry, cand.id, cand.name)
                    }
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Bổ nhiệm
                  </Button>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </TooltipProvider>
  );
}
