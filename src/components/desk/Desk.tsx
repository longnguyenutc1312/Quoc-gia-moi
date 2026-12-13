import { AlertCircle, ArrowRightCircle, BarChart3, Coins, Flag, GitBranch, Globe2, Scale, Shield, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore, type DeskTab } from '@/store/useUiStore';
import { usePreviewImpact } from '@/hooks/usePreviewImpact';
import { useStampSound } from '@/hooks/useStampSound';
import { formatBillion } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AnnualReport } from './AnnualReport';
import { BillCard } from './BillCard';
import { BriefingReport } from './BriefingReport';
import { BudgetPanel } from './BudgetPanel';
import { CabinetPanel } from './CabinetPanel';
import { ConflictMemo } from './ConflictMemo';
import { CrisisCard } from './CrisisCard';
import { DiplomacyPanel } from './DiplomacyPanel';
import { EventCard } from './EventCard';
import { MacroHub } from './MacroHub';
import { MediaSpinPanel } from './MediaSpinPanel';
import { NewbornPanel } from './NewbornPanel';
import { PolicyTree } from './PolicyTree';
import { SecurityPanel } from './SecurityPanel';
import { TaxPanel } from './TaxPanel';

export function Desk() {
  const game = useGameStore((s) => s.game);
  const endTurn = useGameStore((s) => s.endTurn);
  const deskTab = useUiStore((s) => s.deskTab);
  const setDeskTab = useUiStore((s) => s.setDeskTab);
  const openAnnualReport = useUiStore((s) => s.openAnnualReport);
  const { stamp } = useStampSound();
  const { coreDeltas, macroDeltas, pendingChanges } = usePreviewImpact();

  if (!game) return null;

  const isNewborn = game.newborn !== null;
  const effectiveTab: DeskTab = !isNewborn && deskTab === 'newborn' ? 'urgent' : deskTab;
  const pendingMemosCount = game.events.hand.length;
  const activePoliciesCount = Object.values(game.policies.enacted).filter((p) => p.active).length;
  const pendingBillsCount = game.legislature.bills.filter(
    (b) => b.stage === 'preReview' || b.stage === 'parliament' || b.stage === 'court',
  ).length;

  const handleEndTurn = () => {
    const { completedYear } = endTurn();
    stamp('KẾT THÚC QUÝ', 'blue', 700);
    if (completedYear !== null) {
      openAnnualReport(completedYear);
    } else {
      toast.info('Đã hoàn tất quyết toán Quý.');
    }
  };

  return (
    <div className="space-y-4">
      <Tabs value={effectiveTab} onValueChange={(v) => setDeskTab(v as DeskTab)}>
        <TabsList
          className={`grid w-full grid-cols-2 sm:grid-cols-4 ${
            isNewborn ? 'lg:grid-cols-9' : 'lg:grid-cols-8'
          } h-auto`}
        >
          <TabsTrigger value="urgent" className="gap-1.5 py-1.5">
            <AlertCircle className="h-3.5 w-3.5" />
            <span className="truncate">Hồ sơ</span>
            {pendingMemosCount > 0 && (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                {pendingMemosCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="economy" className="gap-1.5 py-1.5">
            <Coins className="h-3.5 w-3.5" />
            <span className="truncate">Kinh tế</span>
            {pendingChanges.length > 0 && (
              <Badge variant="warning" className="ml-0.5 h-4 px-1 text-[10px]">
                {pendingChanges.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="macroHub" className="gap-1.5 py-1.5">
            <BarChart3 className="h-3.5 w-3.5" />
            <span className="truncate">Vĩ mô</span>
            {game.macro.stagflation ? (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                !
              </Badge>
            ) : game.industrial?.siliconShieldActive ? (
              <Badge variant="success" className="ml-0.5 h-4 px-1 text-[10px]">
                Si
              </Badge>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="cabinet" className="gap-1.5 py-1.5">
            <Users className="h-3.5 w-3.5" />
            <span className="truncate">Nội các</span>
            {game.cabinet &&
              Object.values(game.cabinet.ministers).some((m) => m.loyalty < 30) && (
                <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                  !
                </Badge>
              )}
          </TabsTrigger>
          <TabsTrigger value="policies" className="gap-1.5 py-1.5">
            <GitBranch className="h-3.5 w-3.5" />
            <span className="truncate">Chính sách</span>
            <Badge variant="outline" className="ml-0.5 h-4 px-1 text-[10px]">
              {activePoliciesCount}/30
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="legislature" className="gap-1.5 py-1.5">
            <Scale className="h-3.5 w-3.5" />
            <span className="truncate">Tam quyền</span>
            {pendingBillsCount > 0 && (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                {pendingBillsCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5 py-1.5">
            <Shield className="h-3.5 w-3.5" />
            <span className="truncate">An ninh</span>
            {game.security.war && (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                !
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="diplomacy" className="gap-1.5 py-1.5">
            <Globe2 className="h-3.5 w-3.5" />
            <span className="truncate">Đối ngoại</span>
            {game.diplomacy.sanctions.length > 0 && (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                {game.diplomacy.sanctions.length}
              </Badge>
            )}
          </TabsTrigger>
          {isNewborn && (
            <TabsTrigger value="newborn" className="gap-1.5 py-1.5">
              <Flag className="h-3.5 w-3.5" />
              <span className="truncate">Độc lập</span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="urgent" className="space-y-4">
          <CrisisCard />
          <EventCard />
          <ConflictMemo />
          <BriefingReport />
        </TabsContent>

        <TabsContent value="economy" className="space-y-4">
          <TaxPanel />
          <BudgetPanel />
        </TabsContent>

        <TabsContent value="macroHub" className="space-y-4">
          <MacroHub />
        </TabsContent>

        <TabsContent value="cabinet" className="space-y-4">
          <CabinetPanel />
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <PolicyTree />
        </TabsContent>

        <TabsContent value="legislature" className="space-y-4">
          <BillCard />
          <MediaSpinPanel />
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <SecurityPanel />
        </TabsContent>

        <TabsContent value="diplomacy" className="space-y-4">
          <DiplomacyPanel />
        </TabsContent>

        {isNewborn && (
          <TabsContent value="newborn" className="space-y-4">
            <NewbornPanel />
          </TabsContent>
        )}
      </Tabs>

      {/* Thanh tổng hợp thay đổi chờ áp dụng & Nút Kết thúc Quý */}
      <div className="rounded-lg border bg-card p-3.5 shadow-sm space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold">
            Dự báo khi Kết thúc Quý:
            <span className="ml-2 text-muted-foreground font-normal">
              Quỹ {macroDeltas.treasury >= 0 ? '+' : ''}
              {formatBillion(macroDeltas.treasury)} • Lòng dân {coreDeltas.population >= 0 ? '+' : ''}
              {coreDeltas.population} • Pháp quyền {coreDeltas.ruleOfLaw >= 0 ? '+' : ''}
              {coreDeltas.ruleOfLaw} • Lãnh thổ {coreDeltas.territory >= 0 ? '+' : ''}
              {coreDeltas.territory} • Quốc tế {coreDeltas.diplomacy >= 0 ? '+' : ''}
              {coreDeltas.diplomacy}
            </span>
          </div>
          <Button onClick={handleEndTurn} size="default" className="gap-2 font-serif shrink-0">
            Kết thúc Quý
            <ArrowRightCircle className="h-4 w-4" />
          </Button>
        </div>

        {pendingChanges.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t text-[11px]">
            <span className="text-muted-foreground font-medium">Chờ áp dụng:</span>
            {pendingChanges.map((item) => (
              <Badge key={item.label} variant="secondary" className="text-[10px]">
                {item.label}: {item.from} → {item.to}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <AnnualReport />
    </div>
  );
}
