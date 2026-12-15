import { History, Sparkles } from 'lucide-react';
import { CHANGELOG_ENTRIES, CURRENT_APP_VERSION } from '@/data';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ChangelogDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChangelogDialog({ open, onOpenChange }: ChangelogDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Nhật ký Cập nhật ({CURRENT_APP_VERSION})
          </DialogTitle>
          <DialogDescription>
            Tóm tắt các cột mốc phát triển của Quốc Thư từ phiên bản đầu tiên đến hiện tại.
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <div className="dashboard-scrollbar max-h-[65vh] overflow-y-auto pr-2 pb-6 space-y-3">
            <div className="rounded-lg border border-primary/40 bg-primary/5 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge className="font-mono text-xs">v5.0</Badge>
                  <h3 className="font-serif text-sm font-semibold text-foreground">Chiến tranh Khu vực &amp; Hội nghị Hòa bình</h3>
                </div>
                <Badge variant="secondary" className="gap-1 text-[10px] font-semibold text-primary"><Sparkles className="h-3 w-3" />Mới nhất</Badge>
              </div>
              <ul className="space-y-1 text-xs text-muted-foreground list-disc pl-4 leading-relaxed">
                <li>Mô phỏng xung đột khu vực qua các giai đoạn chuẩn bị, giao chiến, hội nghị hòa bình và hậu chiến.</li>
                <li>Quản trị hậu cần quân sự, điểm thắng lợi, kiệt quệ chiến tranh và cảnh báo quốc tế.</li>
                <li>Lựa chọn phương án hòa bình và chính sách quản trị vùng chiếm đóng.</li>
              </ul>
            </div>
            {CHANGELOG_ENTRIES.map((entry) => (
              <div
                key={entry.version}
                className="rounded-lg border border-dossier-border/70 bg-card/80 p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={entry.tag ? 'default' : 'outline'} className="font-mono text-xs">
                      {entry.version}
                    </Badge>
                    <h3 className="font-serif text-sm font-semibold text-foreground">
                      {entry.title}
                    </h3>
                  </div>
                  {entry.tag && (
                    <Badge
                      variant="secondary"
                      className="gap-1 text-[10px] font-semibold text-primary"
                    >
                      <Sparkles className="h-3 w-3" />
                      {entry.tag}
                    </Badge>
                  )}
                </div>
                <ul className="space-y-1 text-xs text-muted-foreground list-disc pl-4 leading-relaxed">
                  {entry.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-background to-transparent"
            aria-hidden="true"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
