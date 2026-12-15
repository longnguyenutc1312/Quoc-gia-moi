import type { PeaceOption } from '@/engine/warfare/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

const OPTIONS: Array<{ id: PeaceOption; title: string; description: string }> = [
  { id: 'annexation', title: 'Sáp nhập trực tiếp', description: 'Mở rộng lãnh thổ nhưng làm gia tăng cảnh báo quốc tế và nguy cơ nổi dậy.' },
  { id: 'puppet', title: 'Lập chính quyền vùng đệm', description: 'Duy trì ảnh hưởng với mức phản ứng quốc tế và bất ổn thấp hơn sáp nhập.' },
  { id: 'occupation', title: 'Chiếm đóng quân sự tạm thời', description: 'Thiết lập quyền kiểm soát quân sự; cần cân đối chi phí và quản trị dân cư.' },
  { id: 'landForConcessions', title: 'Đổi đất lấy nhượng bộ', description: 'Khép lại xung đột bằng thỏa thuận nhượng bộ, giảm căng thẳng quốc tế.' },
];

interface PeaceConferenceModalProps {
  open: boolean;
  onResolve: (option: PeaceOption, opponentAccepted?: boolean) => void;
}

interface PeaceConferenceOptionsProps {
  onResolve: (option: PeaceOption, opponentAccepted?: boolean) => void;
}

/** Phần nội dung thuần để có thể kiểm tra render tĩnh mà không phụ thuộc Radix Portal. */
export function PeaceConferenceOptions({ onResolve }: PeaceConferenceOptionsProps) {
  return (
    <div className="space-y-3">
      <div>
        <h2 className="font-serif text-lg font-semibold">Hội nghị Hòa bình</h2>
        <p className="text-sm text-muted-foreground">Chọn phương án kết thúc chiến sự. Quyết định sẽ ảnh hưởng đến ngân khố, an ninh hậu chiến và quan hệ quốc tế.</p>
      </div>
      <div className="grid gap-2">
        {OPTIONS.map((option) => (
          <div key={option.id} className="rounded-md border p-3 space-y-2">
            <div className="font-semibold text-sm">{option.title}</div>
            <p className="text-xs text-muted-foreground">{option.description}</p>
            <Button size="sm" variant={option.id === 'annexation' ? 'destructive' : 'outline'} onClick={() => onResolve(option.id, option.id === 'landForConcessions')}>
              Chọn phương án
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PeaceConferenceModal({ open, onResolve }: PeaceConferenceModalProps) {
  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <PeaceConferenceOptions onResolve={onResolve} />
      </DialogContent>
    </Dialog>
  );
}
