import { useCallback, useEffect, useState } from 'react';
import { KitchenGame } from './components/KitchenGame';
import { RecipeBookModal } from './components/RecipeBookModal';
import { TitleScreen } from './components/TitleScreen';
import { GameMode, GameScreenState, PlayerProgress } from './types/game';
import { soundEngine } from './utils/sound';
import { loadProgress, saveProgress } from './utils/storage';

export default function App() {
  const [screenState, setScreenState] = useState<GameScreenState>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('CAMPAIGN');
  const [currentDay, setCurrentDay] = useState<number>(1);
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [gameKey, setGameKey] = useState(0);

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  const handleUpdateProgress = useCallback(
    (updater: (prev: PlayerProgress) => PlayerProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        saveProgress(next);
        return next;
      });
    },
    []
  );

  const handleStartGame = (chosenMode: GameMode) => {
    soundEngine.playClick();
    setMode(chosenMode);
    setCurrentDay(1);
    setGameKey((k) => k + 1);
    setScreenState('PLAYING');
  };

  const handleReturnToMenu = () => {
    soundEngine.playClick();
    setScreenState('TITLE_MENU');
  };

  return (
    <>
      {screenState === 'TITLE_MENU' ? (
        <TitleScreen
          progress={progress}
          selectedMode={mode}
          onSelectMode={(m) => {
            soundEngine.playClick();
            setMode(m);
          }}
          onStartGame={handleStartGame}
          onOpenRecipes={() => {
            soundEngine.playClick();
            setRecipeModalOpen(true);
          }}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
        />
      ) : (
        <KitchenGame
          key={gameKey}
          mode={mode}
          screenState={screenState}
          setScreenState={setScreenState}
          progress={progress}
          onUpdateProgress={handleUpdateProgress}
          onOpenRecipes={() => {
            soundEngine.playClick();
            setRecipeModalOpen(true);
          }}
          recipeModalOpen={recipeModalOpen}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onReturnToMenu={handleReturnToMenu}
          currentDay={currentDay}
          setCurrentDay={setCurrentDay}
        />
      )}

      <RecipeBookModal
        isOpen={recipeModalOpen}
        onClose={() => {
          soundEngine.playClick();
          setRecipeModalOpen(false);
        }}
        currentDay={
          screenState === 'TITLE_MENU' || mode === 'ENDLESS' ? 3 : currentDay
        }
      />
    </>
  );
}
