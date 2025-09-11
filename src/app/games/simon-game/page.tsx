"use client";
import { useEffect, useMemo, useState } from "react";
import { createDailyRandom } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { saveScore } from "@/lib/scoring";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

type Color = "red" | "blue" | "green" | "yellow";

interface GameState {
  sequence: Color[];
  playerSequence: Color[];
  isShowingSequence: boolean;
  isPlayerTurn: boolean;
  level: number;
  gameOver: boolean;
  activeColor: Color | null;
}

export default function SimonGamePage() {
  const supabase = useMemo(() => getBrowserSupabase(), []);
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth
      .getUser()
      .then((res: { data: { user: { id: string } | null } }) =>
        setUserId(res.data.user?.id ?? null)
      );
  }, [supabase]);
  const rand = useMemo(() => createDailyRandom(userId), [userId]);

  const [gameState, setGameState] = useState<GameState>({
    sequence: [],
    playerSequence: [],
    isShowingSequence: false,
    isPlayerTurn: false,
    level: 1,
    gameOver: false,
    activeColor: null,
  });

  const [message, setMessage] = useState("Watch the sequence");

  // Initialize game
  useEffect(() => {
    startNewGame();
  }, []);

  const colors: Color[] = ["red", "blue", "green", "yellow"];

  const getRandomColor = (): Color => {
    return colors[Math.floor(rand() * colors.length)];
  };

  const startNewGame = () => {
    const firstColor = getRandomColor();
    setGameState({
      sequence: [firstColor],
      playerSequence: [],
      isShowingSequence: true,
      isPlayerTurn: false,
      level: 1,
      gameOver: false,
      activeColor: null,
    });
    setMessage("Watch the sequence");
    showSequence([firstColor]);
  };

  const showSequence = (sequence: Color[]) => {
    let index = 0;
    const showNext = () => {
      if (index < sequence.length) {
        setGameState(prev => ({ ...prev, activeColor: sequence[index] }));
        setTimeout(() => {
          setGameState(prev => ({ ...prev, activeColor: null }));
          index++;
          setTimeout(showNext, 300);
        }, 600);
      } else {
        setGameState(prev => ({
          ...prev,
          isShowingSequence: false,
          isPlayerTurn: true
        }));
        setMessage("Now repeat the sequence");
      }
    };
    setTimeout(showNext, 1000);
  };

  const handleColorClick = (color: Color) => {
    if (!gameState.isPlayerTurn || gameState.gameOver) return;

    const newPlayerSequence = [...gameState.playerSequence, color];
    setGameState(prev => ({
      ...prev,
      playerSequence: newPlayerSequence,
      activeColor: color,
    }));

    // Check if the current input is correct
    const expectedColor = gameState.sequence[newPlayerSequence.length - 1];
    if (color !== expectedColor) {
      // Wrong color
      setGameState(prev => ({
        ...prev,
        gameOver: true,
        isPlayerTurn: false,
      }));
      setMessage(`Wrong! You reached level ${gameState.level}. Try again!`);
      saveScore({
        gameType: "simon-game",
        score: gameState.level,
        level: gameState.level,
        accuracy: ((newPlayerSequence.length - 1) / gameState.sequence.length) * 100,
        timestamp: new Date().toISOString(),
        userId: userId || undefined,
      });
      return;
    }

    // Turn off the active color after a short delay
    setTimeout(() => {
      setGameState(prev => ({ ...prev, activeColor: null }));
    }, 200);

    // Check if sequence is complete
    if (newPlayerSequence.length === gameState.sequence.length) {
      // Player completed the sequence successfully
      const nextLevel = gameState.level + 1;
      const nextColor = getRandomColor();
      const newSequence = [...gameState.sequence, nextColor];

      setGameState(prev => ({
        ...prev,
        level: nextLevel,
        sequence: newSequence,
        playerSequence: [],
        isShowingSequence: true,
        isPlayerTurn: false,
      }));

      setMessage(`Great! Level ${nextLevel} coming up...`);
      setTimeout(() => {
        showSequence(newSequence);
      }, 1500);
    }
  };

  const getColorClasses = (color: Color) => {
    const isActive = gameState.activeColor === color;
    const baseClasses = "w-24 h-24 rounded-full border-4 border-white/20 transition-all duration-200 ";
    const activeClasses = "ring-8 ring-white/50 shadow-lg scale-105 ";

    switch (color) {
      case "red":
        return baseClasses + (isActive ? activeClasses + "bg-red-500" : "bg-red-400 hover:bg-red-500");
      case "blue":
        return baseClasses + (isActive ? activeClasses + "bg-blue-500" : "bg-blue-400 hover:bg-blue-500");
      case "green":
        return baseClasses + (isActive ? activeClasses + "bg-green-500" : "bg-green-400 hover:bg-green-500");
      case "yellow":
        return baseClasses + (isActive ? activeClasses + "bg-yellow-500" : "bg-yellow-400 hover:bg-yellow-500");
      default:
        return baseClasses;
    }
  };

  return (
    <div className="min-h-screen p-6">
      <GlassCard className="max-w-2xl mx-auto p-6">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Simon Game</h1>
          <p className="text-white/80">Level {gameState.level}</p>
          <p className="text-white/60 mt-2">{message}</p>
        </header>

        <div className="flex justify-center mb-8">
          <div className="grid grid-cols-2 gap-4">
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => handleColorClick(color)}
                className={getColorClasses(color)}
                disabled={!gameState.isPlayerTurn || gameState.gameOver}
              />
            ))}
          </div>
        </div>

        <div className="text-center space-y-4">
          <div className="text-white/60">
            <p>Sequence Length: {gameState.sequence.length}</p>
            <p>Current Progress: {gameState.playerSequence.length} / {gameState.sequence.length}</p>
          </div>

          {gameState.gameOver && (
            <button
              onClick={startNewGame}
              className="px-6 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
            >
              Play Again
            </button>
          )}

          {!gameState.gameOver && !gameState.isPlayerTurn && !gameState.isShowingSequence && (
            <button
              onClick={startNewGame}
              className="px-6 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
            >
              New Game
            </button>
          )}
        </div>

        <div className="text-center mt-6">
          <p className="text-white/60 text-sm">
            Watch the sequence of colors, then click them in the same order to advance to the next level
          </p>
        </div>
      </GlassCard>
    </div>
  );
}