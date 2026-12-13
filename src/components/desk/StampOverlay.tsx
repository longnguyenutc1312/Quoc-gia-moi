import { useUiStore } from '@/store/useUiStore';
import { cn } from '@/lib/utils';

export function StampOverlay() {
  const activeStamp = useUiStore((s) => s.activeStamp);

  if (!activeStamp) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
      <div
        key={activeStamp.id}
        className={cn(
          'animate-stamp-slam select-none rounded-md border-4 px-7 py-3 font-serif text-2xl font-bold uppercase tracking-[0.22em] shadow-lg backdrop-blur-[1px]',
          activeStamp.variant === 'red'
            ? 'border-seal-red text-seal-red bg-background/75'
            : 'border-seal-blue text-seal-blue bg-background/75',
        )}
      >
        {activeStamp.text}
      </div>
    </div>
  );
}
