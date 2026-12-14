import { useUiStore } from '@/store/useUiStore';
import { cn } from '@/lib/utils';
import { TopBar } from './TopBar';
import { MobileTabBar } from './MobileTabBar';
import { NationMap } from '@/components/left/NationMap';
import { CoreStatsPanel } from '@/components/left/CoreStatsPanel';
import { MacroPanel } from '@/components/left/MacroPanel';
import { HistoryChart } from '@/components/left/HistoryChart';
import { Desk } from '@/components/desk/Desk';
import { InstitutionSummary } from '@/components/right/InstitutionSummary';

export function DashboardLayout() {
  const mobileTab = useUiStore((s) => s.mobileTab);

  return (
    <div className="min-h-screen lg:h-screen lg:flex lg:flex-col lg:overflow-hidden bg-background pb-16 lg:pb-0">
      <TopBar />
      <main className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 py-4 lg:flex-1 lg:min-h-0 lg:overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(260px,25%)_1fr_minmax(260px,25%)] gap-4 items-start lg:items-stretch lg:h-full">
          {/* Cột trái: Bản đồ & Chỉ số */}
          <section
            className={cn(
              'dashboard-scrollbar space-y-4 lg:h-full lg:overflow-y-auto lg:pr-1 lg:pb-4',
              mobileTab !== 'map' && 'hidden lg:block',
            )}
          >
            <NationMap />
            <CoreStatsPanel />
            <MacroPanel />
            <HistoryChart />
          </section>

          {/* Cột giữa: Bàn làm việc Nguyên thủ */}
          <section
            className={cn(
              'dashboard-scrollbar min-w-0 lg:h-full lg:overflow-y-auto lg:pr-1',
              mobileTab !== 'desk' && 'hidden lg:block',
            )}
          >
            <Desk />
          </section>

          {/* Cột phải: Thể chế & Dư luận */}
          <section
            className={cn(
              'dashboard-scrollbar space-y-4 lg:h-full lg:overflow-y-auto lg:pr-1 lg:pb-4',
              mobileTab !== 'institutions' && 'hidden lg:block',
            )}
          >
            <InstitutionSummary />
          </section>
        </div>
      </main>
      <MobileTabBar />
    </div>
  );
}
