import { AlertTriangle, CheckCircle2, Eye, ShieldAlert, Sparkles, UserCheck, UserX } from 'lucide-react';
import { ADVISOR_MAP, ADVISOR_POOL } from '@/data/advisors';
import { generateAdvisorBriefing } from '@/engine/advisor/advisorEngine';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const TIER_LABELS: Record<1 | 2 | 3, string> = {
  1: 'Cấp 1 — Sơ cấp',
  2: 'Cấp 2 — Chuyên ngành',
  3: 'Cấp 3 — Quân sư Toàn năng',
};

const DOMAIN_LABELS: Record<string, string> = {
  general: 'Tổng hợp',
  economy: 'Kinh tế',
  security: 'An ninh',
  diplomacy: 'Nghị trường & Đối ngoại',
  all: 'Toàn diện',
};

export function AdvisorDialog() {
  const game = useGameStore((s) => s.game);
  const hireAdvisor = useGameStore((s) => s.hireAdvisor);
  const dismissAdvisor = useGameStore((s) => s.dismissAdvisor);
  const open = useUiStore((s) => s.advisorDialogOpen);
  const setOpen = useUiStore((s) => s.setAdvisorDialogOpen);

  if (!game) return null;

  const activeId = game.advisor?.activeAdvisorId ?? null;
  const activeProfile = activeId ? ADVISOR_MAP[activeId] : null;
  const insights = generateAdvisorBriefing(game);
  const shadowInfluence = game.advisor?.shadowInfluence ?? 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-primary" />
            Phòng Cố vấn Chiến lược
          </DialogTitle>
          <DialogDescription>
            Thuê cố vấn theo cấp bậc để soi thấu rủi ro ẩn và nhận tham mưu chiến lược mỗi Quý.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue={activeProfile ? 'briefing' : 'recruit'} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="briefing">
              Báo cáo Tham mưu Quý này ({insights.length})
            </TabsTrigger>
            <TabsTrigger value="recruit">
              Tuyển dụng &amp; Thay thế Cố vấn
            </TabsTrigger>
          </TabsList>

          <TabsContent value="briefing" className="space-y-4 mt-3">
            {!activeProfile ? (
              <div className="rounded-lg border border-dashed p-6 text-center space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Chính phủ hiện chưa có Cố vấn Chiến lược.
                </p>
                <p className="text-xs text-muted-foreground">
                  Hãy chuyển sang mục Tuyển dụng &amp; Thay thế Cố vấn để chọn người đồng hành phù hợp với ngân sách và mức độ mạo hiểm.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-lg border bg-card p-3.5 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-base font-bold">{activeProfile.name}</span>
                        <Badge variant="secondary" className="text-[10px]">
                          {TIER_LABELS[activeProfile.tier]}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {activeProfile.title} • {DOMAIN_LABELS[activeProfile.domain]} • Lương {activeProfile.upkeepPerQuarter} tỷ/Quý
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[11px] gap-1">
                      <Eye className="h-3 w-3" />
                      Tầm nhìn hiện tại: {activeProfile.tier}/3
                    </Badge>
                  </div>

                  {activeProfile.tier === 3 && (
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground">Ảnh hưởng Hậu trường</span>
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          {shadowInfluence}/100
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-rose-600 transition-all"
                          style={{ width: `${Math.min(100, shadowInfluence)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="text-[11px] text-muted-foreground">
                    {activeProfile.tier < 3
                      ? 'Nâng cấp lên Cố vấn Cấp 2 hoặc Cấp 3 để nhìn thấu thêm các rủi ro ẩn và chỉ số ngầm.'
                      : 'Đang kích hoạt tầm nhìn toàn diện: quét toàn bộ hệ thống và các chỉ số ẩn.'}
                  </div>
                </div>

                {insights.length === 0 ? (
                  <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Không phát hiện điểm nóng khẩn cấp trong phạm vi quan sát của cố vấn hiện tại.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {insights.map((item) => {
                      const isHidden = Boolean(item.isHiddenIntel);
                      const badgeLabel = isHidden
                        ? 'Tình báo mật'
                        : item.severity === 'critical'
                          ? 'Khẩn cấp'
                          : item.severity === 'warning'
                            ? 'Cảnh báo'
                            : 'Cơ hội';

                      return (
                        <div
                          key={item.id}
                          className={cn(
                            'rounded-md border p-3 space-y-1.5',
                            isHidden
                              ? 'border-purple-500/40 bg-purple-500/10'
                              : item.severity === 'critical'
                                ? 'border-rose-500/40 bg-rose-500/10'
                                : item.severity === 'warning'
                                  ? 'border-amber-500/40 bg-amber-500/10'
                                  : 'border-emerald-500/40 bg-emerald-500/10',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-semibold text-xs flex items-center gap-1.5">
                              {item.severity === 'critical' ? (
                                <ShieldAlert className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                              ) : item.severity === 'warning' ? (
                                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                              ) : (
                                <Sparkles className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                              )}
                              {item.title}
                            </div>
                            <Badge variant="outline" className="text-[10px] shrink-0">
                              {badgeLabel}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-foreground/90">{item.detail}</p>
                          <div className="text-[11px] text-muted-foreground">
                            <span className="font-semibold text-foreground/80">Đề xuất: </span>
                            {item.suggestedAction}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="rounded-md border bg-muted/30 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-muted-foreground">
                    Muốn chấm dứt hợp đồng với {activeProfile.name}?
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => dismissAdvisor('amicable')}
                    >
                      Dàn xếp êm đẹp
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="h-7 text-xs gap-1"
                      onClick={() => dismissAdvisor('abrupt')}
                    >
                      <UserX className="h-3.5 w-3.5" />
                      Sa thải cứng
                    </Button>
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="recruit" className="space-y-4 mt-3">
            {([1, 2, 3] as const).map((tier) => (
              <div key={tier} className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  {TIER_LABELS[tier]}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {ADVISOR_POOL.filter((a) => a.tier === tier).map((adv) => {
                    const isCurrent = activeId === adv.id;
                    const canAfford = game.resources.politicalCapital >= adv.hirePcCost;
                    return (
                      <div
                        key={adv.id}
                        className={cn(
                          'rounded-lg border p-3 flex flex-col justify-between gap-2.5',
                          isCurrent ? 'border-2 border-primary bg-primary/5' : 'bg-card',
                        )}
                      >
                        <div className="space-y-1.5">
                          <div className="font-serif text-sm font-bold leading-snug">{adv.name}</div>
                          <div className="text-[11px] font-medium text-primary">{adv.title}</div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            {adv.bio}
                          </p>
                          <div className="text-[11px] space-y-0.5 pt-1">
                            <div>
                              <span className="font-semibold">Chi phí:</span> {adv.hirePcCost} Vốn CT •{' '}
                              {adv.upkeepPerQuarter} tỷ/Quý
                            </div>
                            <div>
                              <span className="font-semibold">Phạm vi:</span>{' '}
                              {DOMAIN_LABELS[adv.domain]}
                              {adv.revealHiddenStats ? ' (Thấy chỉ số ẩn)' : ''}
                            </div>
                          </div>
                          <div className="text-[11px] text-rose-700 dark:text-rose-300">
                            Cái giá: {adv.sideEffects.description}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant={isCurrent ? 'secondary' : 'default'}
                          disabled={isCurrent || !canAfford}
                          className="w-full h-7 text-xs"
                          onClick={() => hireAdvisor(adv.id)}
                        >
                          {isCurrent
                            ? 'Đang đương nhiệm'
                            : canAfford
                              ? `Thuê (${adv.hirePcCost} Vốn CT)`
                              : `Thiếu Vốn CT (${adv.hirePcCost})`}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
