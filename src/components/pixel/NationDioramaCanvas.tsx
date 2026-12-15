import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Film, Pause, Play } from 'lucide-react';
import type { GameState, LegacyRecord } from '@/types';
import { deriveNationVisuals } from '@/lib/pixelArt/sceneState';
import {
  SCENE_HEIGHT,
  SCENE_WIDTH,
  exportLegacyPostcardPng,
  recordNationTimelapseWebm,
  renderNationScene,
} from '@/lib/pixelArt/renderer';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface NationDioramaCanvasProps {
  game: GameState;
  legacyRecord?: LegacyRecord;
  compact?: boolean;
  showExportActions?: boolean;
  className?: string;
}

export function NationDioramaCanvas({
  game,
  legacyRecord,
  compact = false,
  showExportActions = false,
  className,
}: NationDioramaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number>(0);
  const [animated, setAnimated] = useState(true);
  const [recording, setRecording] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const visuals = useMemo(() => deriveNationVisuals(game), [game]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderNationScene(ctx, visuals, frameRef.current);

    if (!animated) return;

    let rafId = 0;
    let lastTick = 0;
    const frameIntervalMs = 110; // ~9 FPS

    const loop = (now: number) => {
      if (now - lastTick >= frameIntervalMs) {
        lastTick = now;
        frameRef.current += 1;
        renderNationScene(ctx, visuals, frameRef.current);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [visuals, animated]);

  const handleDownloadPostcard = () => {
    const dataUrl = exportLegacyPostcardPng(game, legacyRecord);
    if (!dataUrl) {
      setExportNotice('Không thể tạo ảnh Bưu thiếp trên môi trường hiện tại.');
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `buu-thiep-di-san-${game.setup.name.toLowerCase().replace(/\s+/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setExportNotice('Đã tải xuống Bưu thiếp Di sản (.PNG).');
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || recording) return;

    if (!animated) {
      setAnimated(true);
    }

    setRecording(true);
    setExportNotice('Đang quay video kỷ niệm (4 giây)...');
    try {
      const blob = await recordNationTimelapseWebm(canvas, 4000);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `toan-canh-quoc-gia-${game.setup.name.toLowerCase().replace(/\s+/g, '-')}.webm`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportNotice('Đã xuất Video Kỷ niệm (.WebM).');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Trình duyệt không hỗ trợ xuất video WebM.';
      setExportNotice(msg);
    } finally {
      setRecording(false);
    }
  };

  return (
    <div
      className={cn(
        'rounded-lg border bg-card/80 p-2.5 space-y-2',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-foreground">
          Toàn cảnh Quốc gia: {game.setup.name}
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-6 px-2 text-[11px] gap-1"
          onClick={() => setAnimated((prev) => !prev)}
        >
          {animated ? (
            <>
              <Pause className="h-3 w-3" />
              Tạm dừng hoạt ảnh
            </>
          ) : (
            <>
              <Play className="h-3 w-3" />
              Bật hoạt ảnh
            </>
          )}
        </Button>
      </div>

      <div className="relative overflow-hidden rounded border border-slate-800/80">
        <canvas
          ref={canvasRef}
          width={SCENE_WIDTH}
          height={SCENE_HEIGHT}
          aria-label={`Toàn cảnh Pixel Art của ${game.setup.name}`}
          style={{ imageRendering: 'pixelated' }}
          className={cn(
            'w-full h-auto aspect-[3/1] block',
            compact ? 'max-w-xl' : '',
          )}
        />
        <div className="pointer-events-none absolute top-1.5 left-1.5 rounded bg-slate-950/75 px-2 py-0.5 text-[10px] font-medium text-amber-300 backdrop-blur-[1px] border border-amber-400/25">
          ★ {visuals.prestigeLabel} • {visuals.strategicPartnerCount} Đối tác Chiến lược • {visuals.unicornCount} Kỳ lân
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {visuals.activeLandmarks.map((landmark) => (
          <Badge
            key={landmark}
            variant="secondary"
            className="text-[10px] font-normal px-1.5 py-0"
          >
            {landmark}
          </Badge>
        ))}
      </div>

      {showExportActions && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 gap-1.5 text-xs"
              onClick={handleDownloadPostcard}
            >
              <Download className="h-3.5 w-3.5" />
              Tải Bưu thiếp Di sản (.PNG)
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 gap-1.5 text-xs"
              disabled={recording}
              onClick={handleExportVideo}
            >
              <Film className="h-3.5 w-3.5" />
              {recording ? 'Đang quay video...' : 'Xuất Video Kỷ niệm (.WebM)'}
            </Button>
          </div>
          {exportNotice && (
            <span className="text-[11px] text-muted-foreground">{exportNotice}</span>
          )}
        </div>
      )}
    </div>
  );
}
