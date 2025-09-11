"use client";
import { useEffect, useMemo, useState } from "react";
import { createDailyRandom } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { saveScore } from "@/lib/scoring";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

type Theme = 'animals' | 'fruits' | 'colors' | 'shapes';
type Difficulty = 'easy' | 'medium' | 'hard';

interface Card {
  id: number;
  value: string;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

interface GameState {
  cards: Card[];
  flippedCards: number[];
  matchedPairs: number;
  moves: number;
  score: number;
  gameOver: boolean;
  startTime: number;
  timeElapsed: number;
  hintCount: number;
}

const THEMES = {
  animals: [
    { value: 'cat', emoji: '🐱' },
    { value: 'dog', emoji: '🐶' },
    { value: 'bird', emoji: '🐦' },
    { value: 'fish', emoji: '🐠' },
    { value: 'rabbit', emoji: '🐰' },
    { value: 'turtle', emoji: '🐢' },
  ],
  fruits: [
    { value: 'apple', emoji: '🍎' },
    { value: 'banana', emoji: '🍌' },
    { value: 'orange', emoji: '🍊' },
    { value: 'grape', emoji: '🍇' },
    { value: 'strawberry', emoji: '🍓' },
    { value: 'watermelon', emoji: '🍉' },
  ],
  colors: [
    { value: 'red', emoji: '🔴' },
    { value: 'blue', emoji: '🔵' },
    { value: 'green', emoji: '🟢' },
    { value: 'yellow', emoji: '🟡' },
    { value: 'purple', emoji: '🟣' },
    { value: 'pink', emoji: '🩷' },
  ],
  shapes: [
    { value: 'circle', emoji: '⭕' },
    { value: 'square', emoji: '🟦' },
    { value: 'triangle', emoji: '🔺' },
    { value: 'star', emoji: '⭐' },
    { value: 'diamond', emoji: '💎' },
    { value: 'heart', emoji: '❤️' },
  ],
};

export default function MatchingPairsPage() {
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

  const [theme, setTheme] = useState<Theme>('animals');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [gameState, setGameState] = useState<GameState>({
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    moves: 0,
    score: 0,
    gameOver: false,
    startTime: Date.now(),
    timeElapsed: 0,
    hintCount: 3,
  });

  // Timer effect
  useEffect(() => {
    if (gameState.gameOver) return;

    const timer = setInterval(() => {
      setGameState(prev => ({
        ...prev,
        timeElapsed: Math.floor((Date.now() - prev.startTime) / 1000),
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState.gameOver]);

  const getPairCount = (diff: Difficulty): number => {
    switch (diff) {
      case 'easy': return 6; // 12 cards
      case 'medium': return 8; // 16 cards
      case 'hard': return 10; // 20 cards
    }
  };

  const generateCards = (): Card[] => {
    const pairCount = getPairCount(difficulty);
    const themeItems = THEMES[theme].slice(0, pairCount);

    // Create pairs
    const cards: Card[] = [];
    themeItems.forEach((item, index) => {
      // First card of pair
      cards.push({
        id: index * 2,
        value: item.value,
        emoji: item.emoji,
        isFlipped: false,
        isMatched: false,
      });
      // Second card of pair
      cards.push({
        id: index * 2 + 1,
        value: item.value,
        emoji: item.emoji,
        isFlipped: false,
        isMatched: false,
      });
    });

    // Shuffle cards
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }

    return cards;
  };

  const startNewGame = () => {
    const cards = generateCards();
    const hintCount = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 3 : 1;

    setGameState({
      cards,
      flippedCards: [],
      matchedPairs: 0,
      moves: 0,
      score: 0,
      gameOver: false,
      startTime: Date.now(),
      timeElapsed: 0,
      hintCount,
    });
  };

  useEffect(() => {
    startNewGame();
  }, [theme, difficulty, rand]);

  const handleCardClick = (cardId: number) => {
    if (gameState.gameOver) return;

    const card = gameState.cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    const newFlippedCards = [...gameState.flippedCards, cardId];

    if (newFlippedCards.length === 1) {
      // First card flipped
      setGameState(prev => ({
        ...prev,
        flippedCards: newFlippedCards,
        cards: prev.cards.map(c =>
          c.id === cardId ? { ...c, isFlipped: true } : c
        ),
      }));
    } else if (newFlippedCards.length === 2) {
      // Second card flipped
      const [firstCardId, secondCardId] = newFlippedCards;
      const firstCard = gameState.cards.find(c => c.id === firstCardId);
      const secondCard = gameState.cards.find(c => c.id === secondCardId);

      const isMatch = firstCard?.value === secondCard?.value;
      const newMoves = gameState.moves + 1;
      const newScore = gameState.score + (isMatch ? 10 : -2);

      setGameState(prev => ({
        ...prev,
        flippedCards: newFlippedCards,
        moves: newMoves,
        score: Math.max(0, newScore),
        cards: prev.cards.map(c =>
          c.id === cardId ? { ...c, isFlipped: true } : c
        ),
      }));

      // Check for match after a delay
      setTimeout(() => {
        setGameState(prev => {
          const updatedCards = prev.cards.map(c => {
            if (newFlippedCards.includes(c.id)) {
              if (isMatch) {
                return { ...c, isMatched: true };
              } else {
                return { ...c, isFlipped: false };
              }
            }
            return c;
          });

          const newMatchedPairs = prev.matchedPairs + (isMatch ? 1 : 0);
          const totalPairs = getPairCount(difficulty);
          const isGameOver = newMatchedPairs === totalPairs;

          return {
            ...prev,
            cards: updatedCards,
            flippedCards: [],
            matchedPairs: newMatchedPairs,
            gameOver: isGameOver,
          };
        });
      }, 1000);
    }
  };

  const useHint = () => {
    if (gameState.hintCount <= 0 || gameState.gameOver) return;

    // Find an unmatched pair and briefly show one card
    const unmatchedCards = gameState.cards.filter(c => !c.isMatched);
    if (unmatchedCards.length < 2) return;

    // Find a card that has a match
    const cardToHint = unmatchedCards.find(card =>
      unmatchedCards.some(otherCard =>
        otherCard.id !== card.id && otherCard.value === card.value
      )
    );

    if (cardToHint) {
      setGameState(prev => ({
        ...prev,
        hintCount: prev.hintCount - 1,
        cards: prev.cards.map(c =>
          c.id === cardToHint.id ? { ...c, isFlipped: true } : c
        ),
      }));

      // Hide the hint after 2 seconds
      setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          cards: prev.cards.map(c =>
            c.id === cardToHint.id && !c.isMatched ? { ...c, isFlipped: false } : c
          ),
        }));
      }, 2000);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateAccuracy = (): number => {
    if (gameState.moves === 0) return 0;
    const correctMoves = gameState.matchedPairs;
    const totalAttempts = gameState.moves;
    return Math.round((correctMoves / totalAttempts) * 100);
  };

  // Save score when game ends
  useEffect(() => {
    if (gameState.gameOver) {
      const accuracy = calculateAccuracy();
      const timeBonus = Math.max(0, 300 - gameState.timeElapsed); // Bonus for faster completion
      const hintPenalty = (3 - gameState.hintCount) * 5; // Penalty for using hints
      const finalScore = gameState.score + timeBonus - hintPenalty;

      saveScore({
        gameType: "matching-pairs",
        score: Math.max(0, finalScore),
        level: difficulty === "easy" ? 1 : difficulty === "medium" ? 2 : 3,
        moves: gameState.moves,
        accuracy,
        timeElapsed: gameState.timeElapsed,
        theme,
        difficulty,
        timestamp: new Date().toISOString(),
        userId: userId || undefined,
      });
    }
  }, [gameState.gameOver]);

  const gridCols = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 4 : 5;
  const gridRows = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 4 : 4;

  return (
    <div className="min-h-screen p-6">
      <GlassCard className="max-w-6xl mx-auto p-6">
        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Matching Pairs</h1>

          <div className="flex justify-center gap-4 mb-4">
            {(["animals", "fruits", "colors", "shapes"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`px-3 py-2 rounded-lg capitalize text-sm transition-colors ${
                  theme === t
                    ? 'bg-blue-500 text-white'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
                disabled={!gameState.gameOver}
              >
                {t}
              </button>
            ))}
          </div>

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

          <div className="flex justify-center gap-8 text-white/80">
            <div>Score: <span className="font-bold text-white">{gameState.score}</span></div>
            <div>Moves: <span className="font-bold text-white">{gameState.moves}</span></div>
            <div>Time: <span className="font-bold text-white">{formatTime(gameState.timeElapsed)}</span></div>
            <div>Hints: <span className="font-bold text-white">{gameState.hintCount}</span></div>
          </div>
        </header>

        {!gameState.gameOver && (
          <div className="flex justify-center mb-6">
            <div
              className="grid gap-3 max-w-2xl"
              style={{
                gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                gridTemplateRows: `repeat(${gridRows}, 1fr)`
              }}
            >
              {gameState.cards.map((card) => (
                <button
                  key={card.id}
                  onClick={() => handleCardClick(card.id)}
                  className={`
                    aspect-square rounded-lg border-2 transition-all duration-300 transform hover:scale-105
                    ${card.isMatched
                      ? 'bg-green-500 border-green-400 shadow-lg'
                      : card.isFlipped
                        ? 'bg-white border-blue-400 shadow-lg'
                        : 'bg-white/20 border-white/30 hover:bg-white/30'
                    }
                    ${gameState.flippedCards.length >= 2 && gameState.flippedCards.includes(card.id)
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer'
                    }
                  `}
                  disabled={gameState.flippedCards.length >= 2 || card.isMatched}
                >
                  <div className="flex items-center justify-center h-full">
                    {card.isFlipped || card.isMatched ? (
                      <span className="text-3xl">{card.emoji}</span>
                    ) : (
                      <span className="text-2xl text-white/50">?</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {!gameState.gameOver && (
          <div className="flex justify-center gap-4 mb-6">
            <button
              onClick={useHint}
              className="px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-bold"
              disabled={gameState.hintCount <= 0}
            >
              Use Hint ({gameState.hintCount})
            </button>
            <button
              onClick={startNewGame}
              className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-bold"
            >
              Restart
            </button>
          </div>
        )}

        {gameState.gameOver && (
          <div className="text-center">
            <div className="text-4xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-white mb-6">Congratulations!</h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
              <div>
                <div className="text-2xl font-bold text-white mb-1">{gameState.score}</div>
                <div className="text-white/70 text-sm">Final Score</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-400 mb-1">{gameState.moves}</div>
                <div className="text-white/70 text-sm">Total Moves</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-400 mb-1">{calculateAccuracy()}%</div>
                <div className="text-white/70 text-sm">Accuracy</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-400 mb-1">{formatTime(gameState.timeElapsed)}</div>
                <div className="text-white/70 text-sm">Time Taken</div>
              </div>
            </div>

            <div className="text-white/70 mb-6">
              Theme: {theme.charAt(0).toUpperCase() + theme.slice(1)} |
              Difficulty: {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} |
              Pairs Found: {gameState.matchedPairs}/{getPairCount(difficulty)}
            </div>

            <button
              onClick={startNewGame}
              className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-bold"
            >
              Play Again
            </button>
          </div>
        )}

        <div className="text-center mt-8">
          <p className="text-white/60 text-sm">
            Find all matching pairs by flipping cards. Match all pairs to win!
            <br />
            Hints available: {gameState.hintCount > 0 ? 'Use them wisely!' : 'No hints remaining'}
          </p>
        </div>
      </GlassCard>
    </div>
  );
}