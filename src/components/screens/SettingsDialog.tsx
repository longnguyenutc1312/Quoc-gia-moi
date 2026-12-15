import { useEffect, useState } from 'react';
import { HelpCircle, Music, Settings, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { AUDIO_MOOD_LABELS, bgmPlayer } from '@/lib/audioEngine';
import { playStampSound, playUiClick } from '@/lib/sound';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function SettingsDialog() {
  const settingsOpen = useUiStore((s) => s.settingsOpen);
  const setSettingsOpen = useUiStore((s) => s.setSettingsOpen);
  const bgmEnabled = useUiStore((s) => s.bgmEnabled);
  const setBgmEnabled = useUiStore((s) => s.setBgmEnabled);
  const bgmVolume = useUiStore((s) => s.bgmVolume);
  const setBgmVolume = useUiStore((s) => s.setBgmVolume);
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);
  const setSfxEnabled = useUiStore((s) => s.setSfxEnabled);
  const sfxVolume = useUiStore((s) => s.sfxVolume);
  const setSfxVolume = useUiStore((s) => s.setSfxVolume);
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const setReducedMotion = useUiStore((s) => s.setReducedMotion);
  const autoQuarterlyBriefing = useUiStore((s) => s.autoQuarterlyBriefing);
  const setAutoQuarterlyBriefing = useUiStore((s) => s.setAutoQuarterlyBriefing);
  const resetTutorialPref = useUiStore((s) => s.resetTutorialPref);

  const [trackInfo, setTrackInfo] = useState(() => bgmPlayer.getCurrentTrackInfo());

  useEffect(() => {
    setTrackInfo(bgmPlayer.getCurrentTrackInfo());
    return bgmPlayer.subscribe(() => {
      setTrackInfo(bgmPlayer.getCurrentTrackInfo());
    });
  }, []);

  return (
    <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Cài đặt Trải nghiệm
          </DialogTitle>
          <DialogDescription>
            Tùy chỉnh nhạc nền thích ứng, hiệu ứng âm thanh, chuyển động và hướng dẫn tân thủ.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-xs">
          <div className="rounded-lg border p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm flex items-center gap-1.5">
                  <Music className="h-4 w-4 text-primary" />
                  Nhạc nền Thích ứng
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Tự động chuyển giai điệu theo tình hình Thời bình, Căng thẳng hoặc Lưu vong.
                </div>
              </div>
              <Button
                size="sm"
                variant={bgmEnabled ? 'default' : 'outline'}
                className="h-7 text-[11px] shrink-0"
                onClick={() => {
                  if (sfxEnabled) playUiClick(sfxVolume);
                  setBgmEnabled(!bgmEnabled);
                }}
              >
                {bgmEnabled ? 'Đang bật' : 'Đang tắt'}
              </Button>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-[11px] text-muted-foreground w-16 shrink-0">
                Âm lượng
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={bgmVolume}
                aria-label="Âm lượng nhạc nền"
                onChange={(e) => setBgmVolume(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
              <span className="text-[11px] font-medium w-9 text-right tabular-nums">
                {Math.round(bgmVolume * 100)}%
              </span>
            </div>

            <div className="rounded-md bg-muted/40 px-2.5 py-2 flex items-center justify-between gap-2">
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-muted-foreground">Tâm trạng:</span>
                  <Badge variant="outline" className="text-[10px] h-4 px-1.5">
                    {AUDIO_MOOD_LABELS[trackInfo.mood]}
                  </Badge>
                </div>
                <div className="text-[11px] font-medium truncate" title={trackInfo.title}>
                  Đang phát: {trackInfo.title}
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-[11px] gap-1 shrink-0"
                onClick={() => {
                  if (sfxEnabled) playUiClick(sfxVolume);
                  const next = bgmPlayer.nextTrack();
                  setTrackInfo(next);
                }}
              >
                <SkipForward className="h-3 w-3" />
                Chuyển bài tiếp theo
              </Button>
            </div>
          </div>

          <div className="rounded-lg border p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm flex items-center gap-1.5">
                  {sfxEnabled ? <Volume2 className="h-4 w-4 text-primary" /> : <VolumeX className="h-4 w-4" />}
                  Hiệu ứng Âm thanh
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Âm thanh đóng dấu, lật hồ sơ, búa gỗ Quốc hội và thông báo vĩ mô.
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-[11px]"
                  onClick={() => playStampSound('approve', sfxVolume)}
                >
                  Nghe thử hiệu ứng
                </Button>
                <Button
                  size="sm"
                  variant={sfxEnabled ? 'default' : 'outline'}
                  className="h-7 text-[11px]"
                  onClick={() => setSfxEnabled(!sfxEnabled)}
                >
                  {sfxEnabled ? 'Đang bật' : 'Đang tắt'}
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-[11px] text-muted-foreground w-16 shrink-0">
                Âm lượng
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={sfxVolume}
                aria-label="Âm lượng hiệu ứng âm thanh"
                onChange={(e) => setSfxVolume(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
              <span className="text-[11px] font-medium w-9 text-right tabular-nums">
                {Math.round(sfxVolume * 100)}%
              </span>
            </div>
          </div>

          <div className="rounded-lg border p-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm">Giảm hiệu ứng con dấu</div>
              <div className="text-[11px] text-muted-foreground">
                Ẩn hoạt ảnh đóng dấu toàn màn hình để thao tác nhanh hơn.
              </div>
            </div>
            <Button
              size="sm"
              variant={reducedMotion ? 'default' : 'outline'}
              className="h-7 text-[11px]"
              onClick={() => setReducedMotion(!reducedMotion)}
            >
              {reducedMotion ? 'Đang bật' : 'Đang tắt'}
            </Button>
          </div>

          <div className="rounded-lg border p-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm">Báo cáo Đầu Quý tự động</div>
              <div className="text-[11px] text-muted-foreground">
                Tự động mở bảng tóm tắt biến động và tham mưu mỗi khi bước sang Quý mới.
              </div>
            </div>
            <Button
              size="sm"
              variant={autoQuarterlyBriefing ? 'default' : 'outline'}
              className="h-7 text-[11px]"
              onClick={() => setAutoQuarterlyBriefing(!autoQuarterlyBriefing)}
            >
              {autoQuarterlyBriefing ? 'Đang bật' : 'Đang tắt'}
            </Button>
          </div>

          <div className="rounded-lg border p-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-primary" />
                Hướng dẫn Tân thủ
              </div>
              <div className="text-[11px] text-muted-foreground">
                Mở lại bảng tóm tắt quy trình điều hành quốc gia theo từng Quý.
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-[11px]"
              onClick={() => {
                setSettingsOpen(false);
                resetTutorialPref();
              }}
            >
              Mở lại
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
