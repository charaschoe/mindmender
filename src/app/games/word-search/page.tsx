"use client";
import { useEffect, useMemo, useState } from "react";
import { createDailyRandom } from "@/lib/prng";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { saveScore } from "@/lib/scoring";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

interface Cell {
  letter: string;
  isSelected: boolean;
  isFound: boolean;
  row: number;
  col: number;
}

interface Word {
  word: string;
  found: boolean;
  positions: Array<{ row: number; col: number }>;
}

interface GameState {
  grid: Cell[][];
  words: Word[];
  selectedCells: Array<{ row: number; col: number }>;
  isSelecting: boolean;
  startTime: number;
  endTime: number | null;
  gameComplete: boolean;
}

const THEMES = {
  animals: ["CAT", "DOG", "BIRD", "FISH", "HORSE", "LION", "TIGER", "BEAR", "WOLF", "FOX"],
  fruits: ["APPLE", "BANANA", "ORANGE", "GRAPE", "LEMON", "PEACH", "PLUM", "CHERRY", "MELON", "BERRY"],
  colors: ["RED", "BLUE", "GREEN", "YELLOW", "PURPLE", "ORANGE", "PINK", "BLACK", "WHITE", "BROWN"],
  sports: ["SOCCER", "BASKET", "TENNIS", "BASEBALL", "SWIMMING", "RUNNING", "CYCLING", "GOLF", "BOXING", "HOCKEY"]
};

export default function WordSearchPage() {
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

  const [theme, setTheme] = useState<keyof typeof THEMES>("animals");
  const [gameState, setGameState] = useState<GameState>({
    grid: [],
    words: [],
    selectedCells: [],
    isSelecting: false,
    startTime: Date.now(),
    endTime: null,
    gameComplete: false,
  });

  // Initialize game
  useEffect(() => {
    initializeGame();
  }, [theme, rand]);

  const initializeGame = () => {
    const gridSize = 12;
    const words = THEMES[theme].slice(0, 8); // Use 8 words from the theme

    // Create empty grid
    const grid: Cell[][] = Array(gridSize).fill(null).map((_, row) =>
      Array(gridSize).fill(null).map((_, col) => ({
        letter: "",
        isSelected: false,
        isFound: false,
        row,
        col,
      }))
    );

    // Place words in grid
    const placedWords: Word[] = [];
    words.forEach(word => {
      if (placeWordInGrid(grid, word)) {
        const positions = findWordPositions(grid, word);
        placedWords.push({
          word,
          found: false,
          positions,
        });
      }
    });

    // Fill remaining cells with random letters
    fillEmptyCells(grid);

    setGameState({
      grid,
      words: placedWords,
      selectedCells: [],
      isSelecting: false,
      startTime: Date.now(),
      endTime: null,
      gameComplete: false,
    });
  };

  const placeWordInGrid = (grid: Cell[][], word: string): boolean => {
    const directions = [
      [0, 1],   // horizontal
      [1, 0],   // vertical
      [1, 1],   // diagonal down-right
      [1, -1],  // diagonal down-left
    ];

    const gridSize = grid.length;
    let attempts = 0;
    const maxAttempts = 100;

    while (attempts < maxAttempts) {
      const direction = directions[Math.floor(rand() * directions.length)];
      const startRow = Math.floor(rand() * gridSize);
      const startCol = Math.floor(rand() * gridSize);

      if (canPlaceWord(grid, word, startRow, startCol, direction)) {
        // Place the word
        for (let i = 0; i < word.length; i++) {
          const row = startRow + i * direction[0];
          const col = startCol + i * direction[1];
          grid[row][col].letter = word[i];
        }
        return true;
      }
      attempts++;
    }

    return false;
  };

  const canPlaceWord = (grid: Cell[][], word: string, startRow: number, startCol: number, direction: number[]): boolean => {
    const gridSize = grid.length;

    for (let i = 0; i < word.length; i++) {
      const row = startRow + i * direction[0];
      const col = startCol + i * direction[1];

      if (row < 0 || row >= gridSize || col < 0 || col >= gridSize) {
        return false;
      }

      const cell = grid[row][col];
      if (cell.letter !== "" && cell.letter !== word[i]) {
        return false;
      }
    }

    return true;
  };

  const findWordPositions = (grid: Cell[][], word: string): Array<{ row: number; col: number }> => {
    const gridSize = grid.length;
    const positions: Array<{ row: number; col: number }> = [];

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        if (grid[row][col].letter === word[0]) {
          // Check all directions from this starting point
          const directions = [
            [0, 1], [1, 0], [1, 1], [1, -1],
            [0, -1], [-1, 0], [-1, -1], [-1, 1]
          ];

          for (const direction of directions) {
            let match = true;
            const wordPositions: Array<{ row: number; col: number }> = [];

            for (let i = 0; i < word.length; i++) {
              const checkRow = row + i * direction[0];
              const checkCol = col + i * direction[1];

              if (checkRow < 0 || checkRow >= gridSize || checkCol < 0 || checkCol >= gridSize) {
                match = false;
                break;
              }

              if (grid[checkRow][checkCol].letter !== word[i]) {
                match = false;
                break;
              }

              wordPositions.push({ row: checkRow, col: checkCol });
            }

            if (match && wordPositions.length === word.length) {
              return wordPositions;
            }
          }
        }
      }
    }

    return positions;
  };

  const fillEmptyCells = (grid: Cell[][]) => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    grid.forEach(row => {
      row.forEach(cell => {
        if (cell.letter === "") {
          cell.letter = letters[Math.floor(rand() * letters.length)];
        }
      });
    });
  };

  const handleCellMouseDown = (row: number, col: number) => {
    if (gameState.gameComplete) return;

    setGameState(prev => ({
      ...prev,
      isSelecting: true,
      selectedCells: [{ row, col }],
    }));
  };

  const handleCellMouseEnter = (row: number, col: number) => {
    if (!gameState.isSelecting || gameState.gameComplete) return;

    setGameState(prev => ({
      ...prev,
      selectedCells: [...prev.selectedCells, { row, col }],
    }));
  };

  const handleCellMouseUp = () => {
    if (!gameState.isSelecting || gameState.gameComplete) return;

    const selectedWord = gameState.selectedCells
      .map(cell => gameState.grid[cell.row][cell.col].letter)
      .join("");

    // Check if selected word matches any unfound word
    const foundWordIndex = gameState.words.findIndex(
      w => !w.found && w.word === selectedWord
    );

    if (foundWordIndex >= 0) {
      // Mark word as found and update grid
      const newGrid = gameState.grid.map(row =>
        row.map(cell => {
          const isInWord = gameState.selectedCells.some(
            selected => selected.row === cell.row && selected.col === cell.col
          );
          return isInWord ? { ...cell, isFound: true } : cell;
        })
      );

      const newWords = gameState.words.map((word, index) =>
        index === foundWordIndex ? { ...word, found: true } : word
      );

      const isGameComplete = newWords.every(word => word.found);

      setGameState(prev => ({
        ...prev,
        grid: newGrid,
        words: newWords,
        selectedCells: [],
        isSelecting: false,
        gameComplete: isGameComplete,
        endTime: isGameComplete ? Date.now() : null,
      }));

      if (isGameComplete) {
        const timeTaken = Math.floor((Date.now() - gameState.startTime) / 1000);
        const score = calculateScore(timeTaken, gameState.words.length);

        saveScore({
          gameType: "word-search",
          score,
          level: 1,
          timeElapsed: timeTaken,
          theme,
          timestamp: new Date().toISOString(),
          userId: userId || undefined,
        });
      }
    } else {
      setGameState(prev => ({
        ...prev,
        selectedCells: [],
        isSelecting: false,
      }));
    }
  };

  const calculateScore = (timeSeconds: number, wordsFound: number): number => {
    const baseScore = wordsFound * 100;
    const timeBonus = Math.max(0, 300 - timeSeconds); // Bonus for faster completion
    return baseScore + timeBonus;
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentTime = gameState.endTime || Date.now();
  const elapsedTime = Math.floor((currentTime - gameState.startTime) / 1000);

  return (
    <div className="min-h-screen p-6">
      <GlassCard className="max-w-6xl mx-auto p-6">
        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Word Search</h1>
          <div className="flex justify-center gap-4 mb-4">
            {Object.keys(THEMES).map((themeKey) => (
              <button
                key={themeKey}
                onClick={() => setTheme(themeKey as keyof typeof THEMES)}
                className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                  theme === themeKey
                    ? 'bg-blue-500 text-white'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
                disabled={gameState.gameComplete}
              >
                {themeKey}
              </button>
            ))}
          </div>
          <p className="text-white/60">
            {gameState.gameComplete
              ? `Completed in ${formatTime(elapsedTime)}`
              : `Time: ${formatTime(elapsedTime)}`
            }
          </p>
        </header>

        <div className="flex gap-6">
          {/* Game Grid */}
          <div className="flex-1">
            <div
              className="grid gap-1 max-w-2xl mx-auto select-none"
              style={{ gridTemplateColumns: `repeat(${gameState.grid.length}, 1fr)` }}
              onMouseLeave={() => {
                if (gameState.isSelecting) {
                  handleCellMouseUp();
                }
              }}
            >
              {gameState.grid.map((row, rowIndex) =>
                row.map((cell, colIndex) => {
                  const isSelected = gameState.selectedCells.some(
                    selected => selected.row === rowIndex && selected.col === colIndex
                  );

                  return (
                    <button
                      key={`${rowIndex}-${colIndex}`}
                      onMouseDown={() => handleCellMouseDown(rowIndex, colIndex)}
                      onMouseEnter={() => handleCellMouseEnter(rowIndex, colIndex)}
                      onMouseUp={handleCellMouseUp}
                      className={`
                        w-8 h-8 border border-white/20 rounded text-xs font-bold transition-all duration-200
                        ${cell.isFound ? 'bg-green-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}
                        ${isSelected ? 'bg-blue-500 text-white ring-2 ring-blue-300' : ''}
                      `}
                    >
                      {cell.letter}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Word List */}
          <div className="w-64">
            <h3 className="text-white font-bold mb-4">Find these words:</h3>
            <div className="space-y-2">
              {gameState.words.map((word, index) => (
                <div
                  key={index}
                  className={`p-2 rounded text-center font-bold transition-colors ${
                    word.found
                      ? 'bg-green-500 text-white line-through'
                      : 'bg-white/10 text-white'
                  }`}
                >
                  {word.word}
                </div>
              ))}
            </div>

            <div className="mt-6 text-center">
              <p className="text-white/60">
                Found: {gameState.words.filter(w => w.found).length} / {gameState.words.length}
              </p>
            </div>

            {gameState.gameComplete && (
              <div className="mt-6 text-center">
                <button
                  onClick={initializeGame}
                  className="px-6 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
                >
                  New Game
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-white/60 text-sm">
            Click and drag to select words. Find all words to complete the puzzle!
          </p>
        </div>
      </GlassCard>
    </div>
  );
}