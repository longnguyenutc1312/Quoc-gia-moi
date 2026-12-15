import { HelpCircle, Settings, Volume2, VolumeX } from 'lucide-react';
import { playStampSound } from '@/lib/sound';
import { useUiStore } from '@/store/useUiStore';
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
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const setSoundEnabled = useUiStore((s) => s.setSoundEnabled);
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const setReducedMotion = useUiStore((s) => s.setReducedMotion);
  const autoQuarterlyBriefing = useUiStore((s) => s.autoQuarterlyBriefing);
  const setAutoQuarterlyBriefing = useUiStore((s) => s.setAutoQuarterlyBriefing);
  const resetTutorialPref = useUiStore((s) => s.resetTutorialPref);

  return (
    <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Cài đặt Trải nghiệm
          </DialogTitle>
          <DialogDescription>
            Tùy chỉnh âm thanh con dấu, hiệu ứng chuyển động và hướng dẫn tân thủ.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-xs">
          <div className="rounded-lg border p-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm flex items-center gap-1.5">
                {soundEnabled ? <Volume2 className="h-4 w-4 text-primary" /> : <VolumeX className="h-4 w-4" />}
                Âm thanh Con dấu
              </div>
              <div className="text-[11px] text-muted-foreground">
                Phát tiếng đóng dấu khi ký sắc lệnh, dự luật và kết thúc Quý.
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-[11px]"
                onClick={() => playStampSound(true)}
              >
                Thử
              </Button>
              <Button
                size="sm"
                variant={soundEnabled ? 'default' : 'outline'}
                className="h-7 text-[11px]"
                onClick={() => setSoundEnabled(!soundEnabled)}
              >
                {soundEnabled ? 'Đang bật' : 'Đang tắt'}
              </Button>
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
