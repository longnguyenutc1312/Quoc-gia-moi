import { useEffect, useState } from 'react';
import type { NationSetup } from '@/types';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { bgmPlayer, deriveAudioMood } from '@/lib/audioEngine';
import { applyTheme, resolveTheme, resolveThemeFromSetup, type ThemeId } from '@/theme/themes';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/sonner';
import { StampOverlay } from '@/components/desk/StampOverlay';
import { DisclaimerScreen } from '@/components/screens/DisclaimerScreen';
import { TitleScreen } from '@/components/screens/TitleScreen';
import { SetupWizard } from '@/components/setup/SetupWizard';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ExileDashboard } from '@/components/exile/ExileDashboard';
import { GameOverScreen } from '@/components/screens/GameOverScreen';
import { HallOfFameDialog } from '@/components/screens/HallOfFameDialog';
import { VictoryScreen } from '@/components/screens/VictoryScreen';

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const game = useGameStore((s) => s.game);
  const bgmEnabled = useUiStore((s) => s.bgmEnabled);
  const bgmVolume = useUiStore((s) => s.bgmVolume);
  const [setupPreviewTheme, setSetupPreviewTheme] = useState<ThemeId>('ruleOfLaw');
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

  useEffect(() => {
    bgmPlayer.initAutoplayUnlock();
  }, []);

  useEffect(() => {
    bgmPlayer.setEnabled(bgmEnabled);
  }, [bgmEnabled]);

  useEffect(() => {
    bgmPlayer.setVolume(bgmVolume);
  }, [bgmVolume]);

  useEffect(() => {
    const activeState = screen === 'title' || screen === 'setup' ? null : game;
    bgmPlayer.setMood(deriveAudioMood(activeState));
  }, [screen, game]);

  useEffect(() => {
    if (screen === 'playing' && game) {
      applyTheme(resolveTheme(game));
    } else if (screen === 'setup') {
      applyTheme(setupPreviewTheme);
    } else {
      applyTheme('ruleOfLaw');
    }
  }, [screen, game, setupPreviewTheme]);

  const handlePreviewThemeChange = (setup: NationSetup) => {
    setSetupPreviewTheme(resolveThemeFromSetup(setup));
  };

  return (
    <TooltipProvider>
      {!disclaimerAccepted ? (
        <DisclaimerScreen onAccept={() => setDisclaimerAccepted(true)} />
      ) : (
        <>
          {screen === 'title' && <TitleScreen />}
          {screen === 'setup' && <SetupWizard onPreviewThemeChange={handlePreviewThemeChange} />}
          {screen === 'playing' && game && <DashboardLayout />}
          {screen === 'exile' && game && game.exile?.active && <ExileDashboard />}
          {screen === 'gameOver' && game && <GameOverScreen />}
          {screen === 'victory' && game && <VictoryScreen />}
          <HallOfFameDialog />
          <StampOverlay />
        </>
      )}
      <Toaster />
    </TooltipProvider>
  );
}
