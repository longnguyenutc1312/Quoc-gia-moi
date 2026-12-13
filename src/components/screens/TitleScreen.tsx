import {
  FolderOpen,
  Landmark,
  Play,
  RotateCcw,
  Scale,
  ScrollText,
  Settings,
  Shield,
  Trophy,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { formatQuarterYear } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FlagSvg } from '@/components/setup/FlagSvg';
import { SaveLoadDialog } from './SaveLoadDialog';
import { SettingsDialog } from './SettingsDialog';

export function TitleScreen() {
  const game = useGameStore((s) => s.game);
  const openSetup = useGameStore((s) => s.openSetup);
  const resumeSavedGame = useGameStore((s) => s.resumeSavedGame);
  const resetAutosave = useGameStore((s) => s.resetAutosave);
  const setSaveLoadOpen = useUiStore((s) => s.setSaveLoadOpen);
  const setSettingsOpen = useUiStore((s) => s.setSettingsOpen);
  const setHallOfFameOpen = useUiStore((s) => s.setHallOfFameOpen);

  return (
    <div className="min-h-screen bg-background px-4 py-10 flex flex-col items-center justify-center">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center space-y-3">
          <Badge variant="outline" className="px-3 py-1 text-xs uppercase tracking-widest">
            Hồ sơ Lập quốc &amp; Điều hành Quốc gia
          </Badge>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
            QUỐC GIA MỚI
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            Thiết kế bản Hiến pháp đầu tiên, cân bằng Tam quyền phân lập, điều hành ngân sách –
            thuế khóa và chèo lái vận mệnh quốc gia qua những ngã rẽ lịch sử.
          </p>
        </div>

        <Card className="border-2 border-dossier-border bg-dossier shadow-md">
          <CardHeader className="border-b border-dossier-border/70 pb-4">
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <Landmark className="h-5 w-5 text-primary" />
              Bàn làm việc Nguyên thủ Quốc gia
            </CardTitle>
            <CardDescription>
              Mỗi cấu hình thể chế đều mang lại lợi thế và ràng buộc thực tế xuyên suốt 32 Quý (8 năm).
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5 space-y-5">
            {game ? (
              <div className="rounded-md border bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <FlagSvg flag={game.setup.flag} className="w-16 h-11" />
                  <div>
                    <div className="font-serif text-base font-bold text-foreground">
                      {game.setup.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Thủ đô: {game.setup.capital} • {formatQuarterYear(game.calendar)} (Lượt{' '}
                      {game.calendar.turn}/{game.calendar.maxTurns})
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button onClick={resumeSavedGame} className="gap-2">
                    <Play className="h-4 w-4" />
                    Tiếp tục điều hành
                  </Button>
                  <Button variant="outline" onClick={openSetup}>
                    Lập quốc gia mới
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Xóa bản lưu tự động"
                    onClick={resetAutosave}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-md border border-dashed border-dossier-border bg-card/70 p-5">
                <div>
                  <div className="font-serif text-base font-semibold">
                    Chưa có hồ sơ quốc gia nào đang mở
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Bắt đầu bằng việc soạn thảo Hiến pháp hoặc chọn nhanh 1 trong 4 kịch bản mẫu.
                  </p>
                </div>
                <Button size="lg" onClick={openSetup} className="shrink-0 gap-2">
                  <ScrollText className="h-4 w-4" />
                  Kiến tạo Quốc gia mới
                </Button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="rounded-md border bg-card/80 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Scale className="h-4 w-4" />
                  Hiến pháp &amp; Tam quyền
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  5 cấu trúc nhà nước, 9 chính thể, 6 hệ thống bầu cử và 4 mô hình bảo hiến tương thích chặt chẽ.
                </p>
              </div>
              <div className="rounded-md border bg-card/80 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Landmark className="h-4 w-4" />
                  Bách khoa Pháp lý (Codex)
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Rê chuột vào các thuật ngữ gạch chân để tra cứu ngay Công ước Montevideo, UNCLOS 1982, Đường cong Laffer.
                </p>
              </div>
              <div className="rounded-md border bg-card/80 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Shield className="h-4 w-4" />
                  Tự động thích ứng Theme
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Giao diện chuyển đổi linh hoạt giữa Pháp quyền sáng, Trung tính và Thiết quân luật theo thể chế.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setSaveLoadOpen(true)}>
                <FolderOpen className="h-3.5 w-3.5" />
                Quản lý Lưu / Tải
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setHallOfFameOpen(true)}>
                <Trophy className="h-3.5 w-3.5 text-amber-600" />
                Phòng Danh hiệu
              </Button>
              <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setSettingsOpen(true)}>
                <Settings className="h-3.5 w-3.5" />
                Cài đặt
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <SaveLoadDialog />
      <SettingsDialog />
    </div>
  );
}
