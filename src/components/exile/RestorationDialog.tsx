import { useState } from 'react';
import { Flag, ShieldCheck, Sparkles, Users } from 'lucide-react';
import type { ExileRestorationPath, ExileState } from '@/types';
import { getAvailableRestorationPaths } from '@/engine/exile/restoration';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { playStampSound } from '@/lib/sound';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface RestorationDialogProps {
  exile: ExileState;
}

const PATH_ICONS: Record<ExileRestorationPath, typeof Sparkles> = {
  velvetRevolution: Users,
  counterCoup: ShieldCheck,
  internationalMediation: Flag,
};

export function RestorationDialog({ exile }: RestorationDialogProps) {
  const [open, setOpen] = useState(false);
  const restoreFromExile = useGameStore((s) => s.restoreFromExile);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const soundEnabled = useUiStore((s) => s.soundEnabled);

  const paths = getAvailableRestorationPaths(exile);
  const unlockedCount = paths.filter((p) => p.unlocked).length;

  const handleRestore = (path: ExileRestorationPath) => {
    const res = restoreFromExile(path);
    if (res.ok) {
      playStampSound(soundEnabled);
      triggerStamp('ĐÃ PHÊ DUYỆT', 'blue', 900);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant={unlockedCount > 0 ? 'default' : 'outline'}
          className="gap-1.5"
        >
          <Sparkles className="h-4 w-4" />
          Kế hoạch Phục quốc ({unlockedCount}/3 sẵn sàng)
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            Ba Con đường Phục quốc
          </DialogTitle>
          <DialogDescription>
            Đạt đủ ngưỡng của một trong ba kịch bản dưới đây để trở lại nắm quyền điều hành quốc gia.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 mt-2">
          {paths.map((path) => {
            const Icon = PATH_ICONS[path.id];
            return (
              <div
                key={path.id}
                className="rounded-lg border p-3.5 space-y-2 bg-muted/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <Icon className="h-4 w-4 text-amber-600 shrink-0" />
                    {path.name}
                  </div>
                  <Badge variant={path.unlocked ? 'success' : 'outline'}>
                    {path.unlocked ? 'Đủ điều kiện' : 'Chưa đủ'}
                  </Badge>
                </div>
                <p className="text-xs font-medium text-foreground/90">
                  Điều kiện: {path.requirementLabel}
                </p>
                <p className="text-xs text-muted-foreground">{path.consequenceLabel}</p>
                <Button
                  size="sm"
                  className="w-full"
                  disabled={!path.unlocked}
                  onClick={() => handleRestore(path.id)}
                >
                  Phát động Phục quốc
                </Button>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
