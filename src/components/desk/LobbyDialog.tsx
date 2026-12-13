import { useState } from 'react';
import { Coins, Handshake, Scale } from 'lucide-react';
import { toast } from 'sonner';
import type { Bill, MinistryId } from '@/types';
import { MINISTRIES, POLICY_MAP } from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface LobbyDialogProps {
  bill: Bill | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LobbyDialog({ bill, open, onOpenChange }: LobbyDialogProps) {
  const lobbyBill = useGameStore((s) => s.lobbyBill);
  const [promiseMinistry, setPromiseMinistry] = useState<MinistryId>('finance');

  if (!bill) return null;
  const node = POLICY_MAP[bill.policyId];

  const handleLobby = (method: 'pc' | 'concession' | 'promise') => {
    const res = lobbyBill(
      bill.id,
      method,
      method === 'promise' ? promiseMinistry : undefined,
    );
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success('Vận động hành lang thành công — biểu đồ Quốc hội đã cập nhật!');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-base">
            Vận động Hành lang: {node?.name ?? bill.policyId}
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            Dự kiến hiện tại: {bill.projectedSupport}/{bill.required} ghế cần thiết. Hiệu lực dự
            luật: {Math.round(bill.strength * 100)}%.
          </p>
        </DialogHeader>

        <div className="space-y-3 pt-1">
          <div className="rounded-md border p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Coins className="h-3.5 w-3.5 text-primary" />
                Chi Vốn Chính trị
              </span>
              <span className="text-emerald-700 dark:text-emerald-400">+7 ghế</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Tiêu tốn 8 Vốn chính trị để thuyết phục các nghị sĩ dao động bỏ phiếu thuận.
            </p>
            <Button size="sm" className="w-full h-7 text-xs" onClick={() => handleLobby('pc')}>
              Chi 8 Vốn Chính trị
            </Button>
          </div>

          <div className="rounded-md border p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Scale className="h-3.5 w-3.5 text-amber-600" />
                Nhượng bộ Điều khoản
              </span>
              <span className="text-emerald-700 dark:text-emerald-400">+10 ghế</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Cắt giảm các điều khoản cứng rắn để đổi lấy đồng thuận, làm giảm 25% hiệu lực luật.
            </p>
            <Button
              size="sm"
              variant="secondary"
              className="w-full h-7 text-xs"
              disabled={bill.strength <= 0.4}
              onClick={() => handleLobby('concession')}
            >
              Nhượng bộ (-25% hiệu lực)
            </Button>
          </div>

          <div className="rounded-md border p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Handshake className="h-3.5 w-3.5 text-blue-600" />
                Đổi chác Ngân sách Bộ
              </span>
              <span className="text-emerald-700 dark:text-emerald-400">+12 ghế</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Cam kết nâng ngân sách Bộ được chọn lên &ge; 115% ở Quý sau. Thất hứa sẽ làm đảng
              đối tác nổi giận.
            </p>
            <div className="flex gap-2">
              <Select
                value={promiseMinistry}
                onValueChange={(v) => setPromiseMinistry(v as MinistryId)}
              >
                <SelectTrigger className="h-7 text-xs flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MINISTRIES.map((m) => (
                    <SelectItem key={m.id} value={m.id} className="text-xs">
                      {m.shortName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs shrink-0"
                onClick={() => handleLobby('promise')}
              >
                Cam kết
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
