import {
  FolderOpen,
  Landmark,
  Play,
  Scale,
  ScrollText,
  Settings,
  Shield,
  Trophy,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { formatQuarterYear } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FlagSvg } from '@/components/setup/FlagSvg';
import { SaveLoadDialog } from './SaveLoadDialog';
import { SettingsDialog } from './SettingsDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { loadLegacyArchive } from '@/engine/legacy/archetypes';
import { CODEX_LIST } from '@/data';

const GRID_SVG = `data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3cdefs%3e%3cpattern id='grid' width='40' height='40' patternType='userSpaceOnUse'%3e%3cpath stroke='%230f172a' stroke-opacity='0.045' stroke-width='1' d='M 40 0 L 0 0 0 40'/%3e%3c/pattern%3e%3c/defs%3e%3crect width='100%25' height='100%25' fill='url(%23grid)'/%3e%3c/svg%3e`;

export function TitleScreen() {
  const game = useGameStore((s) => s.game);
  const openSetup = useGameStore((s) => s.openSetup);
  const resumeSavedGame = useGameStore((s) => s.resumeSavedGame);
  const resetAutosave = useGameStore((s) => s.resetAutosave);
  const setSaveLoadOpen = useUiStore((s) => s.setSaveLoadOpen);
  const setSettingsOpen = useUiStore((s) => s.setSettingsOpen);
  const setHallOfFameOpen = useUiStore((s) => s.setHallOfFameOpen);

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [legacyUnlocked, setLegacyUnlocked] = useState(0);

  useEffect(() => {
    try {
      const archive = loadLegacyArchive();
      setLegacyUnlocked(archive.unlockedArchetypeIds.length);
    } catch {
      setLegacyUnlocked(0);
    }
  }, []);

  const handleResetSave = () => {
    resetAutosave();
    setConfirmResetOpen(false);
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen relative bg-background px-4 py-10 flex flex-col items-center justify-center overflow-hidden">
        {/* Nền họa tiết lưới kinh tuyến/vĩ tuyến rất mờ */}
        <div
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{ backgroundImage: `url(${GRID_SVG})` }}
          aria-hidden="true"
        />
        <div className="relative z-10 w-full max-w-4xl space-y-8">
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

        <Card
          className="border-2 border-dossier-border bg-dossier shadow-md rounded-xl relative overflow-hidden"
        >
          {/* Viền khung giấy sắc lệnh cổ điển */}
          <div className="absolute inset-0 border border-black/10 pointer-events-none" aria-hidden="true" />
          <div className="absolute inset-0 border-2 border-white/20 pointer-events-none" aria-hidden="true" />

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
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-8 w-8 border-destructive/30 hover:bg-destructive/10"
                        onClick={() => setConfirmResetOpen(true)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Xóa ván đang lưu</TooltipContent>
                  </Tooltip>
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
                  {CODEX_LIST.length} mục thuật ngữ luật học &amp; khoa học chính trị – rê chuột vào thuật ngữ gạch chân để tra cứu ngay Công ước Montevideo, UNCLOS 1982, Đường cong Laffer.
                </p>
              </div>
              <div className="rounded-md border bg-card/80 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Shield className="h-4 w-4" />
                  Đa chế độ: Mới nổi • Đa cực • Lưu vong
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Chơi Quốc gia Mới nổi, bật Thế giới Đa cực hoặc thành lập Chính phủ Lưu vong sau thất bại.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-dossier-border/60">
              <div className="flex items-center gap-1 text-xs text-muted-foreground font-serif">
                <span className="font-semibold text-foreground">Phiên bản v3.0</span>
                &bull;
                <span>{legacyUnlocked}/14 Danh hiệu</span>
                &bull;
                <span>{CODEX_LIST.length} mục Codex</span>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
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
            </div>
          </CardContent>
        </Card>

          <AlertDialog open={confirmResetOpen} onOpenChange={setConfirmResetOpen}>
            <AlertDialogTrigger asChild>
              <button type="button" />
            </AlertDialogTrigger>
            <AlertDialogContent>
              <div>
                <AlertDialogTitle>Xác nhận xóa ván đang lưu</AlertDialogTitle>
                <AlertDialogDescription>
                  Hành động này sẽ xóa bản lưu tự động hiện tại. Dữ liệu đã xóa không thể khôi phục. Bạn chắc chắn muốn tiếp tục?
                </AlertDialogDescription>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>Hủy</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetSave}>Xóa ván</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <SaveLoadDialog />
        <SettingsDialog />
      </div>
    </TooltipProvider>
  );
}
