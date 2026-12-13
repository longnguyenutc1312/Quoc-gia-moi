import { Building2, FileText, MapPin } from 'lucide-react';
import { useUiStore, type MobileTab } from '@/store/useUiStore';
import { cn } from '@/lib/utils';

const TABS: Array<{ id: MobileTab; label: string; icon: typeof MapPin }> = [
  { id: 'map', label: 'Bản đồ & Chỉ số', icon: MapPin },
  { id: 'desk', label: 'Hồ sơ cần ký', icon: FileText },
  { id: 'institutions', label: 'Thể chế & Dư luận', icon: Building2 },
];

export function MobileTabBar() {
  const mobileTab = useUiStore((s) => s.mobileTab);
  const setMobileTab = useUiStore((s) => s.setMobileTab);

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t bg-card/95 backdrop-blur">
      <div className="grid grid-cols-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileTab(tab.id)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 py-2 text-[11px] transition-colors',
                active ? 'text-primary font-semibold bg-primary/10' : 'text-muted-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
