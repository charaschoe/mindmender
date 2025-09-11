"use client";
import { useEffect, useMemo, useState } from "react";
import { createDailyRandom } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { saveScore } from "@/lib/scoring";
import { trackComponentLoad, trackGamePerformance } from "@/lib/performance";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

type GameState = {
  sequence: string[];
  currentIndex: number;
  nBack: number;
  score: number;
  lives: number;
  gameOver: boolean;
  lastWasTarget: boolean;
  message: string;
};

const stimuli = ["A", "B", "C", "D", "E", "F", "G", "H"]; // Simple letters for N-Back

export default function NBackPage() {
  const supabase = useMemo(() => getBrowserSupabase(), []);
  const [userId, setUserId] = useState<string | null>(null);

  // Performance tracking
  const endComponentLoad = trackComponentLoad("NBackGame");
  const trackGameStart = trackGamePerformance("n-back", "game_start");
  const trackGameEnd = trackGamePerformance("n-back", "game_complete");

  useEffect(() => {
    supabase.auth
      .getUser()
      .then((res: { data: { user: { id: string } | null } }) => {
        setUserId(res.data.user?.id ?? null);
        endComponentLoad?.();
      });
  }, [supabase, endComponentLoad]);

  const rand = useMemo(() => createDailyRandom(userId), [userId]);

  const generateSequence = useMemo(() => {
    const sequence: string[] = [];
    for (let i = 0; i < 20; i++) {
      sequence.push(stimuli[Math.floor(rand() * stimuli.length)]);
    }
    return sequence;
  }, [rand]);

  const [gameState, setGameState] = useState<GameState>({
    sequence: generateSequence,
    currentIndex: 0,
    nBack: 2,
    score: 0,
    lives: 3,
    gameOver: false,
    lastWasTarget: false,
    message: "Press Target when you see the same letter as 2 positions back",
  });

  useEffect(() => setGameState(prev => ({ ...prev, sequence: generateSequence })), [generateSequence]);

  const isTarget = (index: number): boolean => {
    if (index < gameState.nBack) return false;
    return gameState.sequence[index] === gameState.sequence[index - gameState.nBack];
  };

  const makeResponse = (isTargetResponse: boolean) => {
    if (gameState.gameOver) return;

    const currentIsTarget = isTarget(gameState.currentIndex);

    if (isTargetResponse === currentIsTarget) {
      // Correct response
      setGameState(prev => ({
        ...prev,
        score: prev.score + 1,
        lastWasTarget: currentIsTarget,
        message: currentIsTarget ? "✓ Correct Match!" : "○ Correct No-Match",
      }));
    } else {
      // Incorrect response
      setGameState(prev => ({
        ...prev,
        lives: prev.lives - 1,
        lastWasTarget: currentIsTarget,
        message: currentIsTarget ? "✗ Missed Match!" : "✗ False Alarm!",
      }));
    }

    // Move to next stimulus
    setTimeout(() => {
      if (gameState.currentIndex >= gameState.sequence.length - 1 || gameState.lives <= 1) {
        // Game over
        setGameState(prev => ({
          ...prev,
          gameOver: true,
          currentIndex: prev.currentIndex + 1,
          message: `Game Over! Final Score: ${prev.score + (isTargetResponse === currentIsTarget ? 1 : 0)}`,
        }));

        // Track game end
        trackGameEnd?.(gameState.score + (isTargetResponse === currentIsTarget ? 1 : 0));

        // Save score
        saveScore({
          gameType: "n-back",
          score: gameState.score + (isTargetResponse === currentIsTarget ? 1 : 0),
          timestamp: new Date().toISOString(),
          userId: userId || undefined,
        });
      } else {
        setGameState(prev => ({
          ...prev,
          currentIndex: prev.currentIndex + 1,
          message: "Press Target when you see the same letter as 2 positions back",
        }));
      }
    }, 1500);
  };

  const resetGame = () => {
    setGameState({
      sequence: generateSequence,
      currentIndex: 0,
      nBack: 2,
      score: 0,
      lives: 3,
      gameOver: false,
      lastWasTarget: false,
      message: "Press Target when you see the same letter as 2 positions back",
    });
  };

  // Track game start
  useEffect(() => {
    if (gameState.currentIndex === 0 && gameState.sequence.length > 0) {
      trackGameStart?.();
    }
  }, [gameState.currentIndex, gameState.sequence.length, trackGameStart]);

  return (
    <div className="min-h-screen p-6">
      <GlassCard className="max-w-4xl mx-auto p-6">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-white">
            N-Back Memory Game
          </h1>
          <a
            href="/dashboard"
            className="px-4 py-2 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-colors"
          >
            ← Back to Dashboard
          </a>
        </header>

        <div className="text-center mb-6">
          <div className="text-6xl font-bold text-white mb-4">
            {gameState.sequence[gameState.currentIndex] || ""}
          </div>
          <p className="text-white/70 mb-4">{gameState.message}</p>
          <div className="flex justify-center space-x-4 text-white/60">
            <span>Score: {gameState.score}</span>
            <span>Lives: {gameState.lives}</span>
            <span>Position: {gameState.currentIndex + 1}/{gameState.sequence.length}</span>
          </div>
        </div>

        {!gameState.gameOver ? (
          <div className="flex justify-center space-x-4 mb-6">
            <button
              onClick={() => makeResponse(true)}
              className="px-8 py-4 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors text-xl font-semibold"
            >
              Target
            </button>
            <button
              onClick={() => makeResponse(false)}
              className="px-8 py-4 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors text-xl font-semibold"
            >
              No Target
            </button>
          </div>
        ) : (
          <div className="text-center mb-6">
            <button
              onClick={resetGame}
              className="px-8 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors text-xl font-semibold"
            >
              Play Again
            </button>
          </div>
        )}

        <div className="text-center text-white/60 text-sm">
          {/* eslint-disable-next-line react/no-unescaped-entities */}
          <p>Instructions: Press "Target" when the current letter matches the letter from 2 positions ago.</p>
          {/* eslint-disable-next-line react/no-unescaped-entities */}
          <p>Press "No Target" when it doesn't match.</p>
        </div>
      </GlassCard>
    </div>
  );
}