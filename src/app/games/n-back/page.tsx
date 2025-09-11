"use client";
import { useEffect, useMemo, useState } from "react";
import { createDailyRandom } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { saveScore } from "@/lib/scoring";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

type StimulusType = 'position' | 'letter' | 'dual';
type Difficulty = 'easy' | 'medium' | 'hard';

interface Stimulus {
  position: number;
  letter: string;
  timestamp: number;
}

interface GameState {
  stimuli: Stimulus[];
  currentStimulusIndex: number;
  nBack: number;
  stimulusType: StimulusType;
  score: number;
  correctResponses: number;
  totalTargets: number;
  totalNonTargets: number;
  falsePositives: number;
  misses: number;
  gameOver: boolean;
  timeRemaining: number;
  currentStimulus?: Stimulus;
  showResult: boolean;
  lastWasTarget: boolean;
  responseTime: number;
}

export default function NBackPage() {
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

  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [gameState, setGameState] = useState<GameState>({
    stimuli: [],
    currentStimulusIndex: 0,
    nBack: 2,
    stimulusType: 'position',
    score: 0,
    correctResponses: 0,
    totalTargets: 0,
    totalNonTargets: 0,
    falsePositives: 0,
    misses: 0,
    gameOver: false,
    timeRemaining: 120,
    showResult: false,
    lastWasTarget: false,
    responseTime: 0,
  });

  const positions = [
    { x: 25, y: 25 }, { x: 50, y: 25 }, { x: 75, y: 25 },
    { x: 25, y: 50 }, { x: 50, y: 50 }, { x: 75, y: 50 },
    { x: 25, y: 75 }, { x: 50, y: 75 }, { x: 75, y: 75 },
  ];

  const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ';

  const generateStimuli = (count: number): Stimulus[] => {
    const stimuli: Stimulus[] = [];
    const stimulusStart = Date.now();

    for (let i = 0; i < count; i++) {
      const position = Math.floor(rand() * positions.length);
      const letter = letters[Math.floor(rand() * letters.length)];
      stimuli.push({
        position,
        letter,
        timestamp: stimulusStart + (i * 2500), // 2.5 seconds apart
      });
    }

    return stimuli;
  };

  const startNewGame = () => {
    const nBack = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3;
    const stimuli = generateStimuli(30 + nBack); // Extra stimuli for N-back buffer

    setGameState({
      stimuli,
      currentStimulusIndex: 0,
      nBack,
      stimulusType: 'position',
      score: 0,
      correctResponses: 0,
      totalTargets: 0,
      totalNonTargets: 0,
      falsePositives: 0,
      misses: 0,
      gameOver: false,
      timeRemaining: difficulty === 'easy' ? 90 : difficulty === 'medium' ? 120 : 150,
      showResult: false,
      lastWasTarget: false,
      responseTime: 0,
    });

    // Start stimulus presentation
    presentNextStimulus(stimuli, 0);
  };

  const presentNextStimulus = (stimuli: Stimulus[], index: number) => {
    if (index >= stimuli.length) {
      setGameState(prev => ({ ...prev, gameOver: true }));
      return;
    }

    const stimulus = stimuli[index];
    setGameState(prev => ({
      ...prev,
      currentStimulus: stimulus,
      currentStimulusIndex: index,
      showResult: false,
    }));

    // Schedule next stimulus
    setTimeout(() => {
      presentNextStimulus(stimuli, index + 1);
    }, 2500); // 2.5 seconds per stimulus
  };

  useEffect(() => {
    if (difficulty) {
      startNewGame();
    }
  }, [difficulty, rand]);

  // Timer effect
  useEffect(() => {
    if (gameState.gameOver || gameState.timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setGameState(prev => {
        const newTime = prev.timeRemaining - 1;
        if (newTime <= 0) {
          return { ...prev, timeRemaining: 0, gameOver: true };
        }
        return { ...prev, timeRemaining: newTime };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState.gameOver, gameState.timeRemaining]);

  const isTarget = (currentIndex: number): boolean => {
    if (currentIndex < gameState.nBack) return false;

    const current = gameState.stimuli[currentIndex];
    const nBack = gameState.stimuli[currentIndex - gameState.nBack];

    if (gameState.stimulusType === 'position') {
      return current.position === nBack.position;
    } else if (gameState.stimulusType === 'letter') {
      return current.letter === nBack.letter;
    } else {
      // Dual N-back
      return current.position === nBack.position && current.letter === nBack.letter;
    }
  };

  const handleResponse = (response: 'match' | 'no-match') => {
    if (!gameState.currentStimulus || gameState.showResult) return;

    const currentIndex = gameState.currentStimulusIndex;
    const isActuallyTarget = isTarget(currentIndex);
    const isCorrect = (response === 'match' && isActuallyTarget) || (response === 'no-match' && !isActuallyTarget);

    let newScore = gameState.score;
    let correctResponses = gameState.correctResponses;
    let falsePositives = gameState.falsePositives;
    let misses = gameState.misses;
    let totalTargets = gameState.totalTargets;
    let totalNonTargets = gameState.totalNonTargets;

    if (isActuallyTarget) {
      totalTargets++;
      if (response === 'match') {
        correctResponses++;
        newScore += 10;
      } else {
        misses++;
      }
    } else {
      totalNonTargets++;
      if (response === 'match') {
        falsePositives++;
        newScore -= 5;
      } else {
        correctResponses++;
      }
    }

    setGameState(prev => ({
      ...prev,
      score: Math.max(0, newScore),
      correctResponses,
      falsePositives,
      misses,
      totalTargets,
      totalNonTargets,
      showResult: true,
      lastWasTarget: isActuallyTarget,
    }));

    // Auto-hide result after 1 second
    setTimeout(() => {
      setGameState(prev => ({ ...prev, showResult: false }));
    }, 1000);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateAccuracy = (): number => {
    const totalResponses = gameState.totalTargets + gameState.totalNonTargets;
    return totalResponses > 0 ? Math.round((gameState.correctResponses / totalResponses) * 100) : 0;
  };

  const calculateSensitivity = (): number => {
    const hitRate = gameState.totalTargets > 0 ? (gameState.correctResponses - gameState.falsePositives) / gameState.totalTargets : 0;
    const falseAlarmRate = gameState.totalNonTargets > 0 ? gameState.falsePositives / gameState.totalNonTargets : 0;
    return gameState.totalTargets > 0 ? Math.round(hitRate * 100) : 0;
  };

  const currentPosition = gameState.currentStimulus ? positions[gameState.currentStimulus.position] : { x: 50, y: 50 };

  if (gameState.gameOver) {
    const accuracy = calculateAccuracy();
    const sensitivity = calculateSensitivity();

    // Save score when game ends
    saveScore({
      gameType: "n-back",
      score: gameState.score,
      level: difficulty === "easy" ? 1 : difficulty === "medium" ? 2 : 3,
      accuracy,
      difficulty,
      timestamp: new Date().toISOString(),
      userId: userId || undefined,
    });
  }

  return (
    <div className="min-h-screen p-6">
      <GlassCard className="max-w-4xl mx-auto p-6">
        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">N-Back Training</h1>
          <div className="flex justify-center gap-4 mb-4">
            {(["easy", "medium", "hard"] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                  difficulty === diff
                    ? 'bg-blue-500 text-white'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
                disabled={!gameState.gameOver}
              >
                {diff}
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-8 text-white/80 mb-4">
            <div>N-Back: <span className="font-bold text-white">{gameState.nBack}</span></div>
            <div>Score: <span className="font-bold text-white">{gameState.score}</span></div>
            <div>Time: <span className={`font-bold ${gameState.timeRemaining <= 10 ? 'text-red-400' : 'text-white'}`}>
              {formatTime(gameState.timeRemaining)}
            </span></div>
          </div>
        </header>

        {!gameState.gameOver && (
          <div className="text-center">
            {/* Stimulus Grid */}
            <div className="relative w-64 h-64 mx-auto mb-8 bg-white/10 rounded-lg border-2 border-white/20">
              <div
                className="absolute w-16 h-16 bg-blue-500 rounded-full transition-all duration-300 flex items-center justify-center text-white font-bold text-xl"
                style={{
                  left: `${currentPosition.x}%`,
                  top: `${currentPosition.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {gameState.currentStimulus?.letter || '?'}
              </div>

              {/* Grid lines for reference */}
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="border border-white/10" />
                ))}
              </div>
            </div>

            {/* Response Buttons */}
            <div className="flex justify-center gap-6 mb-6">
              <button
                onClick={() => handleResponse('match')}
                className="px-8 py-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-bold text-lg"
                disabled={gameState.showResult}
              >
                MATCH
              </button>
              <button
                onClick={() => handleResponse('no-match')}
                className="px-8 py-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-bold text-lg"
                disabled={gameState.showResult}
              >
                NO MATCH
              </button>
            </div>

            {/* Result Feedback */}
            {gameState.showResult && (
              <div className={`text-2xl font-bold mb-4 ${
                gameState.lastWasTarget ? 'text-green-400' : 'text-blue-400'
              }`}>
                {gameState.lastWasTarget ? '✓ Correct Match!' : '○ Correct No-Match'}
              </div>
            )}

            {/* Instructions */}
            <div className="text-white/70 text-sm max-w-2xl mx-auto">
              <p className="mb-2">
                Press <strong>MATCH</strong> if the current stimulus matches the one {gameState.nBack} positions back.
              </p>
              <p>
                Press <strong>NO MATCH</strong> if they don't match.
              </p>
            </div>

            {/* Progress */}
            <div className="mt-6">
              <div className="w-full bg-white/20 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(gameState.currentStimulusIndex / gameState.stimuli.length) * 100}%` }}
                />
              </div>
              <div className="text-white/60 text-sm mt-2">
                Stimulus {gameState.currentStimulusIndex + 1} of {gameState.stimuli.length}
              </div>
            </div>
          </div>
        )}

        {gameState.gameOver && (
          <div className="text-center">
            <div className="text-4xl mb-4">🧠</div>
            <h2 className="text-3xl font-bold text-white mb-6">Session Complete!</h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
              <div>
                <div className="text-2xl font-bold text-white mb-1">{gameState.score}</div>
                <div className="text-white/70 text-sm">Final Score</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-400 mb-1">{calculateAccuracy()}%</div>
                <div className="text-white/70 text-sm">Accuracy</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-400 mb-1">{calculateSensitivity()}%</div>
                <div className="text-white/70 text-sm">Sensitivity</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-400 mb-1">
                  {gameState.correctResponses}/{gameState.totalTargets + gameState.totalNonTargets}
                </div>
                <div className="text-white/70 text-sm">Correct Responses</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6 text-sm">
              <div className="text-left">
                <div className="text-white/70">Targets Presented: <span className="text-white">{gameState.totalTargets}</span></div>
                <div className="text-white/70">Hits: <span className="text-green-400">{gameState.correctResponses - gameState.falsePositives}</span></div>
                <div className="text-white/70">Misses: <span className="text-red-400">{gameState.misses}</span></div>
              </div>
              <div className="text-left">
                <div className="text-white/70">Non-Targets: <span className="text-white">{gameState.totalNonTargets}</span></div>
                <div className="text-white/70">Correct Rejections: <span className="text-green-400">{gameState.totalNonTargets - gameState.falsePositives}</span></div>
                <div className="text-white/70">False Alarms: <span className="text-red-400">{gameState.falsePositives}</span></div>
              </div>
            </div>

            <button
              onClick={startNewGame}
              className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-bold"
            >
              Start New Session
            </button>
          </div>
        )}

        <div className="text-center mt-8">
          <p className="text-white/60 text-sm">
            N-Back training improves working memory and cognitive processing speed.
            Higher N values indicate greater difficulty.
          </p>
        </div>
      </GlassCard>
    </div>
  );
}