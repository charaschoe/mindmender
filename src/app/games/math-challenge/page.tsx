"use client";
import { useEffect, useMemo, useState } from "react";
import { createDailyRandom } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { saveScore } from "@/lib/scoring";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

type Operation = '+' | '-' | '*' | '/';
type Difficulty = 'easy' | 'medium' | 'hard';

interface MathProblem {
  num1: number;
  num2: number;
  operation: Operation;
  answer: number;
  userAnswer?: number;
  timeLimit: number;
}

interface GameState {
  problems: MathProblem[];
  currentProblemIndex: number;
  score: number;
  correctAnswers: number;
  totalAnswered: number;
  timeRemaining: number;
  gameOver: boolean;
  startTime: number;
}

export default function MathChallengePage() {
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
    problems: [],
    currentProblemIndex: 0,
    score: 0,
    correctAnswers: 0,
    totalAnswered: 0,
    timeRemaining: 60,
    gameOver: false,
    startTime: Date.now(),
  });
  const [userInput, setUserInput] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const operations: Operation[] = ['+', '-', '*', '/'];

  const generateProblem = (diff: Difficulty): MathProblem => {
    let num1: number, num2: number, operation: Operation, answer: number;

    switch (diff) {
      case 'easy':
        num1 = Math.floor(rand() * 20) + 1;
        num2 = Math.floor(rand() * 20) + 1;
        operation = operations[Math.floor(rand() * 2)]; // Only + and -
        break;
      case 'medium':
        num1 = Math.floor(rand() * 50) + 1;
        num2 = Math.floor(rand() * 50) + 1;
        operation = operations[Math.floor(rand() * 3)]; // +, -, *
        break;
      case 'hard':
        num1 = Math.floor(rand() * 100) + 1;
        num2 = Math.floor(rand() * 100) + 1;
        operation = operations[Math.floor(rand() * 4)]; // All operations
        break;
    }

    // Calculate answer based on operation
    switch (operation) {
      case '+':
        answer = num1 + num2;
        break;
      case '-':
        // Ensure positive result
        if (num1 < num2) [num1, num2] = [num2, num1];
        answer = num1 - num2;
        break;
      case '*':
        answer = num1 * num2;
        break;
      case '/':
        // Ensure clean division
        answer = Math.floor(rand() * 20) + 1;
        num2 = Math.floor(rand() * 10) + 1;
        num1 = answer * num2;
        break;
    }

    const timeLimit = diff === 'easy' ? 10 : diff === 'medium' ? 15 : 20;

    return {
      num1,
      num2,
      operation,
      answer,
      timeLimit,
    };
  };

  const startNewGame = () => {
    const problems: MathProblem[] = [];
    for (let i = 0; i < 20; i++) {
      problems.push(generateProblem(difficulty));
    }

    setGameState({
      problems,
      currentProblemIndex: 0,
      score: 0,
      correctAnswers: 0,
      totalAnswered: 0,
      timeRemaining: difficulty === 'easy' ? 120 : difficulty === 'medium' ? 180 : 240,
      gameOver: false,
      startTime: Date.now(),
    });
    setUserInput('');
    setShowResult(false);
  };

  useEffect(() => {
    startNewGame();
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

  const submitAnswer = () => {
    if (gameState.gameOver) return;

    const currentProblem = gameState.problems[gameState.currentProblemIndex];
    const userAnswer = parseInt(userInput);

    if (isNaN(userAnswer)) return;

    const correct = userAnswer === currentProblem.answer;
    const timeBonus = Math.max(0, currentProblem.timeLimit - (Date.now() - gameState.startTime) / 1000);
    const pointsEarned = correct ? (10 + Math.floor(timeBonus)) : 0;

    // Update problem with user answer
    const updatedProblems = [...gameState.problems];
    updatedProblems[gameState.currentProblemIndex].userAnswer = userAnswer;

    setGameState(prev => ({
      ...prev,
      problems: updatedProblems,
      currentProblemIndex: prev.currentProblemIndex + 1,
      score: prev.score + pointsEarned,
      correctAnswers: prev.correctAnswers + (correct ? 1 : 0),
      totalAnswered: prev.totalAnswered + 1,
      gameOver: prev.currentProblemIndex + 1 >= prev.problems.length,
    }));

    setIsCorrect(correct);
    setShowResult(true);
    setUserInput('');

    // Auto-advance after showing result
    setTimeout(() => {
      setShowResult(false);
      if (gameState.currentProblemIndex + 1 >= gameState.problems.length) {
        // Game over
        const finalScore = gameState.score + pointsEarned;
        saveScore({
          gameType: "math-challenge",
          score: finalScore,
          level: difficulty === "easy" ? 1 : difficulty === "medium" ? 2 : 3,
          accuracy: ((gameState.correctAnswers + (correct ? 1 : 0)) / (gameState.totalAnswered + 1)) * 100,
          difficulty,
          timestamp: new Date().toISOString(),
          userId: userId || undefined,
        });
      }
    }, 1500);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentProblem = (): MathProblem | null => {
    if (gameState.currentProblemIndex >= gameState.problems.length) return null;
    return gameState.problems[gameState.currentProblemIndex];
  };

  const currentProblem = getCurrentProblem();

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      submitAnswer();
    }
  };

  return (
    <div className="min-h-screen p-6">
      <GlassCard className="max-w-4xl mx-auto p-6">
        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Math Challenge</h1>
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
                disabled={gameState.currentProblemIndex > 0 && !gameState.gameOver}
              >
                {diff}
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-8 text-white/80">
            <div>Score: <span className="font-bold text-white">{gameState.score}</span></div>
            <div>Correct: <span className="font-bold text-green-400">{gameState.correctAnswers}</span></div>
            <div>Time: <span className={`font-bold ${gameState.timeRemaining <= 10 ? 'text-red-400' : 'text-white'}`}>
              {formatTime(gameState.timeRemaining)}
            </span></div>
          </div>
        </header>

        {!gameState.gameOver && currentProblem && (
          <div className="text-center">
            {/* Progress Bar */}
            <div className="w-full bg-white/20 rounded-full h-3 mb-6">
              <div
                className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${(gameState.currentProblemIndex / gameState.problems.length) * 100}%` }}
              />
            </div>

            {/* Current Problem */}
            <div className="mb-8">
              <div className="text-6xl font-bold text-white mb-6">
                {currentProblem.num1} {currentProblem.operation} {currentProblem.num2} = ?
              </div>

              {!showResult ? (
                <div className="flex justify-center gap-4">
                  <input
                    type="number"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="text-4xl text-center w-32 px-4 py-3 bg-white/10 border-2 border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-blue-400"
                    placeholder="?"
                    autoFocus
                  />
                  <button
                    onClick={submitAnswer}
                    className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-bold"
                    disabled={!userInput.trim()}
                  >
                    Submit
                  </button>
                </div>
              ) : (
                <div className={`text-4xl font-bold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                  {isCorrect ? '✓ Correct!' : `✗ Wrong! Answer: ${currentProblem.answer}`}
                </div>
              )}
            </div>

            {/* Problem Counter */}
            <div className="text-white/60">
              Problem {gameState.currentProblemIndex + 1} of {gameState.problems.length}
            </div>
          </div>
        )}

        {gameState.gameOver && (
          <div className="text-center">
            <div className="text-4xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-white mb-4">Game Over!</h2>
            <div className="grid grid-cols-2 gap-8 mb-6">
              <div>
                <div className="text-2xl font-bold text-white mb-1">{gameState.score}</div>
                <div className="text-white/70">Final Score</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-400 mb-1">
                  {gameState.correctAnswers}/{gameState.totalAnswered}
                </div>
                <div className="text-white/70">Correct Answers</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-400 mb-1">
                  {gameState.totalAnswered > 0 ? Math.round((gameState.correctAnswers / gameState.totalAnswered) * 100) : 0}%
                </div>
                <div className="text-white/70">Accuracy</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-400 mb-1">
                  {formatTime(difficulty === 'easy' ? 120 : difficulty === 'medium' ? 180 : 240 - gameState.timeRemaining)}
                </div>
                <div className="text-white/70">Time Used</div>
              </div>
            </div>

            <button
              onClick={startNewGame}
              className="px-8 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-bold"
            >
              Play Again
            </button>
          </div>
        )}

        {!gameState.gameOver && gameState.currentProblemIndex === 0 && (
          <div className="text-center">
            <button
              onClick={startNewGame}
              className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-bold"
            >
              Start Challenge
            </button>
          </div>
        )}

        <div className="text-center mt-8">
          <p className="text-white/60 text-sm">
            Answer as many math problems as you can before time runs out!
            <br />
            Earn bonus points for answering quickly.
          </p>
        </div>
      </GlassCard>
    </div>
  );
}