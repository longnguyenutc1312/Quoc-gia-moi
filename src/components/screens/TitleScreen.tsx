import {
  FolderOpen,
  History,
  Info,
  Landmark,
  Play,
  Scale,
  ScrollText,
  Settings,
  Shield,
  Trophy,
  Trash2,
  Zap,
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
import { ChangelogDialog } from './ChangelogDialog';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { loadLegacyArchive } from '@/engine/legacy/archetypes';
import { CODEX_LIST, CURRENT_APP_VERSION, NATION_PRESETS, VISIBLE_REGIMES } from '@/data';

const GRID_SVG = `data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3cdefs%3e%3cpattern id='grid' width='40' height='40' patternType='userSpaceOnUse'%3e%3cpath stroke='%230f172a' stroke-opacity='0.045' stroke-width='1' d='M 40 0 L 0 0 0 40'/%3e%3c/pattern%3e%3c/defs%3e%3crect width='100%25' height='100%25' fill='url(%23grid)'/%3e%3c/svg%3e`;

export function TitleScreen() {
  const game = useGameStore((s) => s.game);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const openSetup = useGameStore((s) => s.openSetup);
  const resumeSavedGame = useGameStore((s) => s.resumeSavedGame);
  const resetAutosave = useGameStore((s) => s.resetAutosave);
  const setSaveLoadOpen = useUiStore((s) => s.setSaveLoadOpen);
  const setSettingsOpen = useUiStore((s) => s.setSettingsOpen);
  const setHallOfFameOpen = useUiStore((s) => s.setHallOfFameOpen);

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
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

  const handleQuickStart = () => {
    const preset = NATION_PRESETS[0];
    const seed = Math.floor(Math.random() * 0x7fffffff) || 1;
    startNewGame({
      ...preset.setup,
      seed,
      randomizeWorld: true,
    });
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen relative bg-background px-4 py-10 flex flex-col items-center justify-start sm:justify-center overflow-x-hidden overflow-y-auto">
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
            QUỐC THƯ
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
              <div className="rounded-md border bg-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center justify-between gap-3 rounded-md bg-muted/35 px-3 py-2 border border-border/60 min-w-0">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <FlagSvg flag={game.setup.flag} className="w-14 h-10 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-serif text-base font-bold text-foreground truncate">
                        {game.setup.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Thủ đô: {game.setup.capital} • {formatQuarterYear(game.calendar)} (Lượt{' '}
                        {game.calendar.turn}/{game.calendar.maxTurns})
                      </div>
                    </div>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setConfirmResetOpen(true)}
                        aria-label="Xóa ván đang lưu"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Xóa ván đang lưu</TooltipContent>
                  </Tooltip>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 shrink-0">
                  <Button onClick={resumeSavedGame} className="gap-2 h-10">
                    <Play className="h-4 w-4 shrink-0" />
                    Tiếp tục điều hành
                  </Button>
                  <Button variant="secondary" onClick={handleQuickStart} className="gap-1.5 h-10">
                    <Zap className="h-4 w-4 text-amber-600 shrink-0" />
                    Chơi nhanh ngay
                  </Button>
                  <Button variant="outline" onClick={openSetup} className="h-10 py-1 px-3 flex-col items-start justify-center gap-0">
                    <span className="text-xs font-semibold leading-tight">Lập quốc gia mới</span>
                    <span className="text-[10px] font-normal text-muted-foreground leading-tight">
                      Tự thiết kế Hiến pháp (7 bước)
                    </span>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-md border border-dashed border-dossier-border bg-card/70 p-5">
                <div>
                  <div className="font-serif text-base font-semibold">
                    Chưa có hồ sơ quốc gia nào đang mở
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Vào thẳng Quý 1 với kịch bản chuẩn Cộng hòa Pháp quyền Hiện đại hoặc tự soạn thảo Hiến pháp.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                  <Button size="lg" onClick={handleQuickStart} className="gap-2 shadow-sm">
                    <Zap className="h-4 w-4" />
                    <span className="flex flex-col items-start text-left leading-tight">
                      <span>Chơi nhanh ngay</span>
                      <span className="text-[10px] font-normal opacity-90">
                        Cộng hòa Pháp quyền Hiện đại • Quý 1
                      </span>
                    </span>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={openSetup}
                    className="gap-2"
                  >
                    <ScrollText className="h-4 w-4 shrink-0" />
                    <span className="flex flex-col items-start text-left leading-tight">
                      <span>Lập quốc gia mới</span>
                      <span className="text-[10px] font-normal text-muted-foreground">
                        Tự thiết kế Hiến pháp (7 bước)
                      </span>
                    </span>
                  </Button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="rounded-md border bg-card/80 p-3.5 space-y-1">
                <div className="flex items-start gap-1.5 text-xs font-semibold text-primary">
                  <Scale className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Hiến pháp &amp; Tam quyền</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  5 cấu trúc nhà nước, {VISIBLE_REGIMES.length} chính thể, 6 hệ thống bầu cử và 4 mô hình bảo hiến tương thích chặt chẽ.
                </p>
              </div>
              <div className="rounded-md border bg-card/80 p-3.5 space-y-1">
                <div className="flex items-start gap-1.5 text-xs font-semibold text-primary">
                  <Landmark className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Bách khoa Pháp lý</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {CODEX_LIST.length} mục thuật ngữ luật học &amp; khoa học chính trị – rê chuột vào thuật ngữ gạch chân để tra cứu ngay Công ước Montevideo, UNCLOS 1982, Đường cong Laffer.
                </p>
              </div>
              <div className="rounded-md border bg-card/80 p-3.5 space-y-1">
                <div className="flex items-start gap-1.5 text-xs font-semibold text-primary">
                  <Shield className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Mới nổi • Đa cực • Lưu vong</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Chơi Quốc gia Mới nổi, bật Thế giới Đa cực hoặc thành lập Chính phủ Lưu vong sau thất bại.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-dossier-border/60">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-serif">
                <span className="font-semibold text-foreground">Phiên bản {CURRENT_APP_VERSION}</span>
                <button
                  type="button"
                  onClick={() => setChangelogOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-2.5 py-0.5 font-sans text-[11px] font-medium text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                >
                  <History className="h-3 w-3" />
                  Xem cập nhật
                </button>
                &bull;
                <span>{legacyUnlocked}/14 Danh hiệu</span>
                &bull;
                <span>{CODEX_LIST.length} mục Bách khoa</span>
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
          <footer className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
            <span>Dự án cá nhân phi lợi nhuận • Mô phỏng hư cấu 100%</span>
            <button
              type="button"
              onClick={() => setCreditsOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" />
              Giới thiệu / Miễn trừ trách nhiệm &amp; Ghi nguồn (Credits)
            </button>
          </footer>
        </div>
        <SaveLoadDialog />
        <SettingsDialog />
        <ChangelogDialog open={changelogOpen} onOpenChange={setChangelogOpen} />
        <Dialog open={creditsOpen} onOpenChange={setCreditsOpen}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-serif flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" />
                Giới thiệu, Miễn trừ trách nhiệm &amp; Ghi nguồn
              </DialogTitle>
              <DialogDescription>
                Thông tin pháp lý, cảnh báo nội dung và bản quyền tài nguyên sử dụng trong Quốc Thư.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 text-xs leading-relaxed text-foreground/90">
              <div className="rounded border bg-muted/30 p-3 space-y-1">
                <div className="font-semibold text-foreground">Tuyên bố phi lợi nhuận &amp; Tính hư cấu</div>
                <p className="text-muted-foreground">
                  Đây là dự án cá nhân phi lợi nhuận phục vụ học tập và giải trí, hoàn toàn miễn phí, không quảng cáo. Mọi quốc gia, bản đồ, thể chế, nhân vật, tổ chức, sự kiện và số liệu đều là sản phẩm tưởng tượng; mọi sự trùng hợp (nếu có) hoàn toàn ngẫu nhiên. Hình ảnh quốc kỳ và tên gọi do người chơi tự thiết kế trong trò chơi hoàn toàn mang tính hư cấu, không đại diện cho bất kỳ quốc gia hay tổ chức nào ngoài đời thực.
                </p>
              </div>
              <div className="rounded border bg-muted/30 p-3 space-y-1">
                <div className="font-semibold text-foreground">Cảnh báo nội dung</div>
                <p className="text-muted-foreground">
                  Trò chơi mô phỏng các tình huống khủng hoảng chính trị, xung đột, bạo loạn và biến động kinh tế dưới dạng văn bản giả tưởng; không mang tính kích động bạo lực hay phản ánh thực tế.
                </p>
              </div>
              <div className="rounded border bg-muted/30 p-3 space-y-1.5">
                <div className="font-semibold text-foreground">Ghi nguồn tài nguyên (Credits)</div>
                <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                  <li>
                    <strong className="text-foreground">Âm thanh (BGM):</strong> 6 bản nhạc nền (<code>bgm-peace</code>, <code>bgm-tension</code>, <code>bgm-exile</code>) được tạo bằng <strong>Suno AI</strong>, sử dụng cho mục đích phi thương mại.
                  </li>
                  <li>
                    <strong className="text-foreground">Font chữ:</strong> Be Vietnam Pro &amp; Noto Serif (<code>@fontsource</code>, giấy phép SIL Open Font License 1.1).
                  </li>
                  <li>
                    <strong className="text-foreground">Biểu tượng:</strong> Lucide Icons (giấy phép ISC).
                  </li>
                  <li>
                    <strong className="text-foreground">Lưu trữ:</strong> Toàn bộ tiến trình lưu cục bộ trên trình duyệt (<code>localStorage</code>), không gửi dữ liệu ra máy chủ ngoài.
                  </li>
                </ul>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
