import { AlertCircle, Briefcase, Scale } from 'lucide-react';
import { useUiStore, type DeskTab } from '@/store/useUiStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { BriefingReport } from './BriefingReport';

export function Desk() {
  const deskTab = useUiStore((s) => s.deskTab);
  const setDeskTab = useUiStore((s) => s.setDeskTab);

  return (
    <div className="space-y-4">
      <Tabs value={deskTab} onValueChange={(v) => setDeskTab(v as DeskTab)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="urgent" className="gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" />
            Hồ sơ Khẩn
          </TabsTrigger>
          <TabsTrigger value="memos" className="gap-1.5">
            <Briefcase className="h-3.5 w-3.5" />
            Tờ trình Nội các
          </TabsTrigger>
          <TabsTrigger value="bills" className="gap-1.5">
            <Scale className="h-3.5 w-3.5" />
            Dự luật
          </TabsTrigger>
        </TabsList>

        <TabsContent value="urgent" className="space-y-4">
          <BriefingReport />
        </TabsContent>

        <TabsContent value="memos">
          <Card className="border-dossier-border bg-dossier">
            <CardContent className="p-6 text-center space-y-2">
              <div className="font-serif text-base font-bold">
                Kệ Tờ trình Nội các &amp; Ngân sách
              </div>
              <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                Thanh trượt 4 loại thuế, phân bổ ngân sách 5 Bộ ngành, Cây Chính sách 30 ô và Tờ
                trình Xung đột Song trùng / Ngành dọc sẽ được mở khóa ở Phase 2.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bills">
          <Card className="border-dossier-border bg-dossier">
            <CardContent className="p-6 text-center space-y-2">
              <div className="font-serif text-base font-bold">Nghị trường &amp; Bảo hiến</div>
              <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                Quy trình vận động dự luật qua Quốc hội, kiểm tra Vi hiến của Tòa án và Đóng khung
                Truyền thông sẽ được kích hoạt ở Phase 3.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
