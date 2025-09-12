"use client";
import { useEffect, useMemo, useState } from "react";
import { saveScore } from "@/lib/scoring";
import { useGameAuth } from "@/hooks/useGameAuth";
import { useDailyRandom } from "@/hooks/useDailyRandom";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

type Difficulty = "easy" | "medium" | "hard";

interface Cell {
	value: number;
	isGiven: boolean;
	isValid: boolean;
}

export default function SudokuPage() {
	const { userId, isLoading, error } = useGameAuth();
	const rand = useDailyRandom(userId);

	const [difficulty, setDifficulty] = useState<Difficulty>("easy");
	const [grid, setGrid] = useState<Cell[][]>([]);
	const [selectedCell, setSelectedCell] = useState<{
		row: number;
		col: number;
	} | null>(null);
	const [startTime, setStartTime] = useState<number>(Date.now());
	const [elapsedTime, setElapsedTime] = useState<number>(0);
	const [gameComplete, setGameComplete] = useState(false);
	const [message, setMessage] = useState(
		"Select a cell and enter a number 1-9"
	);

	// Timer effect
	useEffect(() => {
		if (!gameComplete) {
			const timer = setInterval(() => {
				setElapsedTime(Date.now() - startTime);
			}, 1000);
			return () => clearInterval(timer);
		}
	}, [startTime, gameComplete]);

	// Initialize game
	useEffect(() => {
		initializeGame();
	}, [difficulty, rand]);

	const initializeGame = () => {
		const newGrid = generateSudokuPuzzle(difficulty);
		setGrid(newGrid);
		setSelectedCell(null);
		setStartTime(Date.now());
		setElapsedTime(0);
		setGameComplete(false);
		setMessage("Select a cell and enter a number 1-9");
	};

	const generateSudokuPuzzle = (diff: Difficulty): Cell[][] => {
		// Create empty 9x9 grid
		const grid: Cell[][] = Array(9)
			.fill(null)
			.map(() =>
				Array(9)
					.fill(null)
					.map(() => ({ value: 0, isGiven: false, isValid: true }))
			);

		// For simplicity, create a basic solvable puzzle
		// In a real implementation, you'd use a proper Sudoku generator
		const basePuzzle = [
			[5, 3, 0, 0, 7, 0, 0, 0, 0],
			[6, 0, 0, 1, 9, 5, 0, 0, 0],
			[0, 9, 8, 0, 0, 0, 0, 6, 0],
			[8, 0, 0, 0, 6, 0, 0, 0, 3],
			[4, 0, 0, 8, 0, 3, 0, 0, 1],
			[7, 0, 0, 0, 2, 0, 0, 0, 6],
			[0, 6, 0, 0, 0, 0, 2, 8, 0],
			[0, 0, 0, 4, 1, 9, 0, 0, 5],
			[0, 0, 0, 0, 8, 0, 0, 7, 9],
		];

		// Fill the grid with the base puzzle
		for (let row = 0; row < 9; row++) {
			for (let col = 0; col < 9; col++) {
				const value = basePuzzle[row][col];
				grid[row][col] = {
					value: value,
					isGiven: value !== 0,
					isValid: true,
				};
			}
		}

		// Remove cells based on difficulty
		const cellsToRemove =
			diff === "easy" ? 30 : diff === "medium" ? 45 : 55;
		let removed = 0;
		while (removed < cellsToRemove) {
			const row = Math.floor(rand() * 9);
			const col = Math.floor(rand() * 9);
			if (grid[row][col].isGiven) {
				grid[row][col] = { value: 0, isGiven: false, isValid: true };
				removed++;
			}
		}

		return grid;
	};

	const isValidMove = (row: number, col: number, value: number): boolean => {
		// Check row
		for (let c = 0; c < 9; c++) {
			if (c !== col && grid[row][c].value === value) return false;
		}

		// Check column
		for (let r = 0; r < 9; r++) {
			if (r !== row && grid[r][col].value === value) return false;
		}

		// Check 3x3 box
		const boxRow = Math.floor(row / 3) * 3;
		const boxCol = Math.floor(col / 3) * 3;
		for (let r = boxRow; r < boxRow + 3; r++) {
			for (let c = boxCol; c < boxCol + 3; c++) {
				if ((r !== row || c !== col) && grid[r][c].value === value)
					return false;
			}
		}

		return true;
	};

	const handleCellClick = (row: number, col: number) => {
		if (gameComplete || grid[row][col].isGiven) return;
		setSelectedCell({ row, col });
	};

	const handleNumberInput = async (value: number) => {
		if (!selectedCell || gameComplete) return;

		const { row, col } = selectedCell;
		if (grid[row][col].isGiven) return;

		const newGrid = grid.map((r, ri) =>
			r.map((cell, ci) => {
				if (ri === row && ci === col) {
					const isValid = value === 0 || isValidMove(row, col, value);
					return { ...cell, value: value, isValid };
				}
				return cell;
			})
		);

		setGrid(newGrid);

		// Check if puzzle is complete
		const isComplete = newGrid.every((row) =>
			row.every((cell) => cell.value !== 0)
		);

		if (isComplete) {
			const allValid = newGrid.every((row) =>
				row.every((cell) => cell.isValid)
			);

			if (allValid) {
				setGameComplete(true);
				const timeInSeconds = Math.floor(elapsedTime / 1000);
				setMessage(
					`Congratulations! Completed in ${formatTime(timeInSeconds)}`
				);

				const scoreData = {
					gameType: "sudoku" as const,
					score: calculateScore(difficulty, timeInSeconds),
					level:
						difficulty === "easy"
							? 1
							: difficulty === "medium"
							? 2
							: 3,
					timeElapsed: timeInSeconds,
					difficulty,
					timestamp: new Date().toISOString(),
					userId: userId || undefined,
				};
				const success = await saveScore(scoreData);
				setMessage(
					`Congratulations! Completed in ${formatTime(
						timeInSeconds
					)}` +
						(success
							? " – Score gespeichert"
							: " – Score lokal, Sync später")
				);
			}
		}
	};

	const calculateScore = (diff: Difficulty, timeSeconds: number): number => {
		const baseScore = diff === "easy" ? 100 : diff === "medium" ? 200 : 300;
		const timeBonus = Math.max(0, 300 - timeSeconds); // Bonus for faster completion
		return baseScore + timeBonus;
	};

	const formatTime = (seconds: number): string => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	const renderGrid = () => {
		return (
			<div className="grid grid-cols-9 gap-1 max-w-md mx-auto">
				{grid.map((row, rowIndex) =>
					row.map((cell, colIndex) => {
						const isSelected =
							selectedCell?.row === rowIndex &&
							selectedCell?.col === colIndex;
						const isGiven = cell.isGiven;
						const hasConflict = !cell.isValid && cell.value !== 0;

						return (
							<button
								key={`${rowIndex}-${colIndex}`}
								onClick={() =>
									handleCellClick(rowIndex, colIndex)
								}
								className={`
                  w-10 h-10 border text-center font-bold transition-all duration-200
                  ${
						isSelected
							? "border-blue-400 bg-blue-100"
							: "border-gray-300"
					}
                  ${
						isGiven
							? "bg-gray-100 text-gray-800"
							: "bg-white text-blue-600 hover:bg-gray-50"
					}
                  ${hasConflict ? "border-red-400 bg-red-50 text-red-600" : ""}
                  ${
						(rowIndex + 1) % 3 === 0 && rowIndex < 8
							? "border-b-2 border-b-gray-600"
							: ""
					}
                  ${
						(colIndex + 1) % 3 === 0 && colIndex < 8
							? "border-r-2 border-r-gray-600"
							: ""
					}
                `}
								disabled={isGiven}
							>
								{cell.value !== 0 ? cell.value : ""}
							</button>
						);
					})
				)}
			</div>
		);
	};

	const numberButtons = [1, 2, 3, 4, 5, 6, 7, 8, 9];

	if (isLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-white text-xl">Lade...</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<GlassCard className="p-6 text-center">
					<h1 className="text-2xl font-bold text-white mb-2">
						{error.type === "auth"
							? "Auth-Fehler"
							: "Netzwerk-Fehler"}
					</h1>
					<p className="text-white/80">{error.message}</p>
					<p className="text-white/60 mt-2">Spiele offline</p>
				</GlassCard>
			</div>
		);
	}

	return (
		<div className="min-h-screen p-6">
			<GlassCard className="max-w-4xl mx-auto p-6">
				<header className="text-center mb-6">
					<h1 className="text-3xl font-bold text-white mb-2">
						Sudoku
					</h1>
					<div className="flex justify-center gap-4 mb-4">
						{(["easy", "medium", "hard"] as const).map((diff) => (
							<button
								key={diff}
								onClick={() => setDifficulty(diff)}
								className={`px-4 py-2 rounded-lg capitalize transition-colors ${
									difficulty === diff
										? "bg-blue-500 text-white"
										: "bg-white/20 text-white hover:bg-white/30"
								}`}
								disabled={gameComplete}
							>
								{diff}
							</button>
						))}
					</div>
					<p className="text-white/60">{message}</p>
					{!gameComplete && (
						<p className="text-white/80 mt-2">
							Time: {formatTime(Math.floor(elapsedTime / 1000))}
						</p>
					)}
				</header>

				<div className="flex justify-center mb-6">{renderGrid()}</div>

				<div className="flex justify-center gap-2 mb-6">
					{numberButtons.map((num) => (
						<button
							key={num}
							onClick={async () => await handleNumberInput(num)}
							className="w-10 h-10 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors font-bold"
							disabled={!selectedCell || gameComplete}
						>
							{num}
						</button>
					))}
					<button
						onClick={async () => await handleNumberInput(0)}
						className="px-3 py-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors"
						disabled={!selectedCell || gameComplete}
					>
						Clear
					</button>
				</div>

				<div className="text-center">
					<button
						onClick={initializeGame}
						className="px-6 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
					>
						New Game
					</button>
				</div>
			</GlassCard>
		</div>
	);
}
