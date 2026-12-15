import { useCallback } from 'react';
import { playStampSound } from '@/lib/sound';
import { useUiStore, type StampVariant } from '@/store/useUiStore';

export function useStampSound() {
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const sfxVolume = useUiStore((s) => s.sfxVolume);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const reducedMotion = useUiStore((s) => s.reducedMotion);

  const stamp = useCallback(
    (text: string, variant: StampVariant = 'red', durationMs = 700) => {
      if (soundEnabled) {
        playStampSound(variant === 'red' ? 'reject' : 'approve', sfxVolume);
      }
      if (!reducedMotion) {
        triggerStamp(text, variant, durationMs);
      }
    },
    [soundEnabled, sfxVolume, reducedMotion, triggerStamp],
  );

  const playClickStamp = useCallback(() => {
    if (soundEnabled) {
      playStampSound('approve', sfxVolume);
    }
  }, [soundEnabled, sfxVolume]);

  return { stamp, playClickStamp, soundEnabled };
}
