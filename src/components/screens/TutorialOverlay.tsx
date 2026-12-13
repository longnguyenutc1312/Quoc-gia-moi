import { useState } from 'react';
import { BookOpen, Compass, Landmark, Scale } from 'lucide-react';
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

const STEPS = [
  {
    icon: Compass,
    title: '1. Cột Trái — Bản đồ & 5 Chỉ số Cốt lõi',
    body: 'Theo dõi Lòng dân, Lãnh thổ, Pháp quyền, Ngoại giao và Ngân khố. Rê chuột vào bất kỳ phương án quyết định nào để xem trước tác động (Preview Impact) lên các chỉ số.',
  },
  {
    icon: Landmark,
    title: '2. Cột Giữa — Bàn Làm việc Nguyên thủ',
    body: 'Xử lý Hồ sơ Khẩn, điều chỉnh Thuế khóa & Ngân sách 5 Bộ, ký Chính sách, đệ trình Dự luật qua Quốc hội/Tòa án, quản lý An ninh, Đối ngoại và hồ sơ Độc lập (nếu chơi Quốc gia mới nổi).',
  },
  {
    icon: Scale,
    title: '3. Cột Phải — Thể chế & Báo chí',
    body: 'Quan sát tương quan ghế Quốc hội, mức độ hài lòng của 6 Nhóm lợi ích và tiêu đề Báo chí phản ánh trực tiếp quyết định của bạn sau mỗi Quý.',
  },
  {
    icon: BookOpen,
    title: '4. Bách khoa Pháp lý (Codex) & Lưu trữ',
    body: 'Rê chuột hoặc bấm vào các thuật ngữ gạch chân nét đứt để tra cứu luật quốc tế. Dùng nút Lưu/Tải trên thanh công cụ để giữ nhiều mốc thời gian an toàn.',
  },
];

export function TutorialOverlay() {
  const tutorialOpen = useUiStore((s) => s.tutorialOpen);
  const closeTutorial = useUiStore((s) => s.closeTutorial);
  const [dontShowAgain, setDontShowAgain] = useState(true);

  return (
    <Dialog open={tutorialOpen} onOpenChange={(open) => !open && closeTutorial(false)}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Hướng dẫn Tân thủ</Badge>
          </div>
          <DialogTitle className="font-serif text-xl pt-1">
            Chào mừng tới Bàn làm việc của Nguyên thủ
          </DialogTitle>
          <DialogDescription>
            Nắm nhanh 4 nguyên tắc cốt lõi để giữ vững vận mệnh quốc gia qua 32 Quý (8 năm).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5 text-xs">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-lg border bg-muted/30 p-3 flex gap-3">
                <Icon className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-semibold text-sm">{step.title}</div>
                  <p className="text-muted-foreground leading-relaxed">{step.body}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="rounded border-input"
            />
            <span>Không tự hiện lại lần sau</span>
          </label>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => closeTutorial(true)}>
              Bỏ qua
            </Button>
            <Button size="sm" onClick={() => closeTutorial(dontShowAgain)}>
              Bắt đầu điều hành
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
