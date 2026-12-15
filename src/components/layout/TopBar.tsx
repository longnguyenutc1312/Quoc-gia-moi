import {
  BookOpen,
  Coins,
  FolderOpen,
  HelpCircle,
  Home,
  PlusCircle,
  Settings,
  Trophy,
  UserCheck,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { selectTheme } from '@/store/selectors';
import { THEME_LABELS } from '@/theme/themes';
import { formatBillion, formatQuarterYear } from '@/lib/format';
import { CodexBrowser } from '@/components/codex/CodexBrowser';
import { SaveLoadDialog } from '@/components/screens/SaveLoadDialog';
import { SettingsDialog } from '@/components/screens/SettingsDialog';
import { AdvisorDialog } from '@/components/desk/AdvisorDialog';
import { generateAdvisorBriefing } from '@/engine/advisor/advisorEngine';
import { TutorialOverlay } from '@/components/screens/TutorialOverlay';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FlagSvg } from '@/components/setup/FlagSvg';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { CodexText } from '@/components/codex/CodexText';

export function TopBar() {
  const game = useGameStore((s) => s.game);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const openSetup = useGameStore((s) => s.openSetup);
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const bgmEnabled = useUiStore((s) => s.bgmEnabled);
  const setSoundEnabled = useUiStore((s) => s.setSoundEnabled);
  const setBgmEnabled = useUiStore((s) => s.setBgmEnabled);
  const anyAudioEnabled = soundEnabled || bgmEnabled;
  const handleToggleAllAudio = () => {
    const next = !anyAudioEnabled;
    setSoundEnabled(next);
    setBgmEnabled(next);
  };
  const openCodex = useUiStore((s) => s.openCodex);
  const setSaveLoadOpen = useUiStore((s) => s.setSaveLoadOpen);
  const setSettingsOpen = useUiStore((s) => s.setSettingsOpen);
  const setAdvisorDialogOpen = useUiStore((s) => s.setAdvisorDialogOpen);
  const setHallOfFameOpen = useUiStore((s) => s.setHallOfFameOpen);
  const openTutorial = useUiStore((s) => s.openTutorial);

  if (!game) return null;

  const theme = selectTheme(game);
  const advisorInsights = generateAdvisorBriefing(game);
  const criticalAdvisorCount = advisorInsights.filter((i) => i.severity === 'critical').length;
  const warningAdvisorCount = advisorInsights.filter((i) => i.severity === 'warning').length;

  return (
    <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur px-3 sm:px-5 py-1.5">
      <div className="mx-auto flex max-w-[1600px] flex-wrap lg:flex-nowrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <FlagSvg flag={game.setup.flag} className="w-9 h-6 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-sm font-bold truncate">{game.setup.name}</span>
              <Badge variant="outline" className="hidden xl:inline-flex text-[10px] shrink-0">
                {THEME_LABELS[theme]}
              </Badge>
            </div>
            <div className="text-[11px] text-muted-foreground whitespace-nowrap">
              {formatQuarterYear(game.calendar)} • Lượt {game.calendar.turn}/{game.calendar.maxTurns}
              {game.calendar.turnsUntilElection !== null
                ? ` • Bầu cử: ${game.calendar.turnsUntilElection}Q`
                : ' • Không bầu cử'}
            </div>
          </div>
        </div>

        {/* Chỉ số đọc nhanh (tách biệt style với nút bấm) */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-muted/70 px-2.5 py-1 text-xs">
            <Zap className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <HoverCard openDelay={120}>
              <HoverCardTrigger asChild>
                <button type="button" className="text-muted-foreground hover:text-foreground underline decoration-dotted underline-offset-2">
                  Vốn Chính trị (PC):
                </button>
              </HoverCardTrigger>
              <HoverCardContent className="w-72 text-xs leading-relaxed">Nguồn lực chính trị dùng để vận động các nhóm lợi ích, đàm phán và thông qua quyết sách. <CodexText text="[[von_chinh_tri|Vốn Chính trị]]" /></HoverCardContent>
            </HoverCard>
            <span className="font-bold tabular-nums">{game.resources.politicalCapital}</span>
          </div>

          <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-muted/70 px-2.5 py-1 text-xs">
            <Coins className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span className="hidden sm:inline text-muted-foreground">Ngân sách:</span>
            <span className="font-bold tabular-nums">{formatBillion(game.resources.treasury)}</span>
          </div>
        </div>

        {/* Cụm nút chức năng */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-1 shrink-0">

          <Button
            variant="outline"
            size="sm"
            className={
              criticalAdvisorCount > 0
                ? 'h-8 gap-1 text-xs border-rose-500/60 bg-rose-500/10 hover:bg-rose-500/15'
                : warningAdvisorCount > 0
                  ? 'h-8 gap-1 text-xs border-amber-500/60 bg-amber-500/10 hover:bg-amber-500/15'
                  : 'h-8 gap-1 text-xs border-primary/40 bg-primary/5 hover:bg-primary/10'
            }
            onClick={() => setAdvisorDialogOpen(true)}
            title="Mở Phòng Cố vấn Chiến lược"
          >
            <UserCheck className="h-3.5 w-3.5 text-primary" />
            <span className="hidden xl:inline font-medium">Phòng Cố vấn</span>
            {criticalAdvisorCount > 0 ? (
              <Badge variant="destructive" className="h-4 px-1 text-[10px]">
                {criticalAdvisorCount}
              </Badge>
            ) : warningAdvisorCount > 0 ? (
              <Badge variant="warning" className="h-4 px-1 text-[10px]">
                {warningAdvisorCount}
              </Badge>
            ) : null}
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1 text-xs"
            onClick={() => openCodex()}
            title="Mở Bách khoa Pháp lý & Chính trị"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Bách khoa</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1 text-xs"
            onClick={() => setSaveLoadOpen(true)}
            title="Lưu & Tải hồ sơ quốc gia"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Lưu/Tải</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1 text-xs"
            onClick={() => setHallOfFameOpen(true)}
            title="Phòng Trưng bày Danh hiệu Sử học"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-600" />
            <span className="hidden xl:inline">Di sản</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setSettingsOpen(true)}
            title="Cài đặt trải nghiệm"
          >
            <Settings className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={openTutorial}
            title="Hướng dẫn tân thủ"
          >
            <HelpCircle className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handleToggleAllAudio}
            title={anyAudioEnabled ? 'Tắt âm thanh (Nhạc nền & Hiệu ứng)' : 'Bật âm thanh (Nhạc nền & Hiệu ứng)'}
            aria-label={anyAudioEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {anyAudioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>

          <Button variant="outline" size="sm" className="h-8 gap-1 text-xs" onClick={openSetup} title="Kiến tạo quốc gia mới">
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Nước mới</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={returnToTitle}
            title="Về màn hình chính"
          >
            <Home className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <CodexBrowser />
      <SaveLoadDialog />
      <SettingsDialog />
      <AdvisorDialog />
      <TutorialOverlay />
    </header>
  );
}
