import { toast } from 'sonner';
import type { Bill } from '@/types';
import { POLICY_MAP } from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { playGavelSound, playStampSound } from '@/lib/sound';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface CourtRulingDialogProps {
  bill: Bill | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CourtRulingDialog({ bill, open, onOpenChange }: CourtRulingDialogProps) {
  const respondToRuling = useGameStore((s) => s.respondToRuling);
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const sfxVolume = useUiStore((s) => s.sfxVolume);
  const triggerStamp = useUiStore((s) => s.triggerStamp);

  if (!bill) return null;
  const node = POLICY_MAP[bill.policyId];

  const handleAction = (response: 'accept' | 'amend' | 'pressure') => {
    const res = respondToRuling(bill.id, response);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    if (soundEnabled) {
      playGavelSound(sfxVolume);
      playStampSound(response === 'pressure' ? 'reject' : 'approve', sfxVolume);
    }
    triggerStamp(
      response === 'accept' ? 'TUÂN THỦ' : response === 'amend' ? 'TU CHỈNH' : 'CƯỠNG CHẾ',
      response === 'pressure' ? 'red' : 'blue',
    );
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Badge variant="destructive" className="text-xs font-serif">
              VI HIẾN
            </Badge>
            <DialogTitle className="font-serif text-base">
              Phán quyết Tòa án Hiến pháp
            </DialogTitle>
          </div>
          <p className="text-xs text-muted-foreground pt-1">
            Dự luật <strong>{node?.name ?? bill.policyId}</strong> bị Tòa án tuyên trái với Hiến
            pháp. Bạn chọn phản ứng nào?
          </p>
        </DialogHeader>

        <div className="space-y-2.5 pt-1">
          <div className="rounded-md border p-3 space-y-1.5">
            <div className="text-xs font-semibold">1. Chấp nhận phán quyết (Hủy dự luật)</div>
            <p className="text-[11px] text-muted-foreground">
              Tôn trọng cơ chế kiểm soát quyền lực. Pháp quyền +5, Độc lập tư pháp +3, Quốc tế +4.
            </p>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => handleAction('accept')}
            >
              Chấp nhận &amp; Rút luật
            </Button>
          </div>

          <div className="rounded-md border p-3 space-y-1.5">
            <div className="text-xs font-semibold">2. Sửa luật mềm lại</div>
            <p className="text-[11px] text-muted-foreground">
              Điều chỉnh để hợp hiến: hiệu lực chính sách giảm 30% và trễ thêm 1 Quý khi triển khai.
            </p>
            <Button
              size="sm"
              variant="secondary"
              className="h-7 text-xs"
              onClick={() => handleAction('amend')}
            >
              Sửa mềm &amp; Triển khai
            </Button>
          </div>

          <div className="rounded-md border border-rose-500/40 bg-rose-500/5 p-3 space-y-1.5">
            <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
              3. Gây sức ép / Bất chấp phán quyết
            </div>
            <p className="text-[11px] text-muted-foreground">
              Ban hành ngay với 100% hiệu lực, nhưng Pháp quyền -20, Quốc tế -15, Độc lập tư pháp
              -15 và Bê bối +12.
            </p>
            <Button
              size="sm"
              variant="destructive"
              className="h-7 text-xs"
              onClick={() => handleAction('pressure')}
            >
              Bất chấp &amp; Thực thi ngay
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
