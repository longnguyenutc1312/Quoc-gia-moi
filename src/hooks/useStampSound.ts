import { useCallback } from 'react';
import { playStampSound } from '@/lib/sound';
import { useUiStore, type StampVariant } from '@/store/useUiStore';

export function useStampSound() {
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const reducedMotion = useUiStore((s) => s.reducedMotion);

  const stamp = useCallback(
    (text: string, variant: StampVariant = 'red', durationMs = 700) => {
      if (soundEnabled) {
        playStampSound(true);
      }
      if (!reducedMotion) {
        triggerStamp(text, variant, durationMs);
      }
    },
    [soundEnabled, reducedMotion, triggerStamp],
  );

  const playClickStamp = useCallback(() => {
    if (soundEnabled) {
      playStampSound(true);
    }
  }, [soundEnabled]);

  return { stamp, playClickStamp, soundEnabled };
}
