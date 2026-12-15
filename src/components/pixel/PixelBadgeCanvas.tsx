import { useEffect, useRef } from 'react';
import { getBadgeById, renderPixelBadgeToCanvas } from '@/lib/pixelArt/badges';
import { cn } from '@/lib/utils';

export interface PixelBadgeCanvasProps {
  badgeId: string;
  size?: number;
  unlocked?: boolean;
  className?: string;
}

export function PixelBadgeCanvas({
  badgeId,
  size = 32,
  unlocked = true,
  className,
}: PixelBadgeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const badge = getBadgeById(badgeId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderPixelBadgeToCanvas(ctx, badge, 1, !unlocked);
  }, [badge, unlocked]);

  return (
    <canvas
      ref={canvasRef}
      width={16}
      height={16}
      aria-label={badge.label}
      title={badge.label}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        imageRendering: 'pixelated',
      }}
      className={cn(
        'shrink-0 rounded border border-border/60 bg-background/60',
        !unlocked && 'opacity-55',
        className,
      )}
    />
  );
}
