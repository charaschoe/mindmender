"use client";
import { useEffect, useMemo, useState } from "react";
import { saveScore } from "@/lib/scoring";
import { useGameAuth } from "@/hooks/useGameAuth";
import { useDailyRandom } from "@/hooks/useDailyRandom";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

interface Cell {
	letter: string;
	isBlack: boolean;
	number: number | null;
	isAcrossStart: boolean;
	isDownStart: boolean;
	row: number;
	col: number;
}

interface Clue {
	number: number;
	direction: "across" | "down";
	text: string;
	answer: string;
	startRow: number;
	startCol: number;
	length: number;
}

interface Puzzle {
	grid: Cell[][];
	clues: Clue[];
	theme: string;
	difficulty: "easy" | "medium" | "hard";
}

const SAMPLE_PUZZLES: Record<
	"easy" | "medium" | "hard",
	Omit<Puzzle, "difficulty">
> = {
	easy: {
		theme: "Animals",
		grid: [
			// 5x5 grid for easy
			[
				{
					letter: "",
					isBlack: false,
					number: 1,
					isAcrossStart: true,
					isDownStart: true,
					row: 0,
					col: 0,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 0,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 0,
					col: 2,
				},
				{
					letter: "",
					isBlack: false,
					number: 2,
					isAcrossStart: true,
					isDownStart: false,
					row: 0,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 0,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 0,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: 3,
					isAcrossStart: true,
					isDownStart: false,
					row: 1,
					col: 2,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 0,
				},
				{
					letter: "",
					isBlack: false,
					number: 4,
					isAcrossStart: false,
					isDownStart: true,
					row: 2,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 2,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 0,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 2,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 0,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 2,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 4,
				},
			],
		],
		clues: [
			{
				number: 1,
				direction: "across",
				text: "Large marsupial",
				answer: "KOALA",
				startRow: 0,
				startCol: 0,
				length: 5,
			},
			{
				number: 2,
				direction: "across",
				text: "Striped feline",
				answer: "TIGER",
				startRow: 0,
				startCol: 3,
				length: 5,
			},
			{
				number: 3,
				direction: "across",
				text: "Ocean mammal",
				answer: "WHALE",
				startRow: 1,
				startCol: 2,
				length: 5,
			},
			{
				number: 4,
				direction: "down",
				text: "Flightless bird",
				answer: "OSTRICH",
				startRow: 2,
				startCol: 1,
				length: 7,
			},
		],
	},
	medium: {
		theme: "Colors",
		grid: [
			[
				{
					letter: "",
					isBlack: false,
					number: 1,
					isAcrossStart: true,
					isDownStart: true,
					row: 0,
					col: 0,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 0,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 0,
					col: 2,
				},
				{
					letter: "",
					isBlack: false,
					number: 3,
					isAcrossStart: true,
					isDownStart: false,
					row: 0,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 0,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 0,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 2,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: 2,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 0,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: true,
					row: 2,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 2,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 0,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 2,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 0,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 2,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 4,
				},
			],
		],
		clues: [
			{
				number: 1,
				direction: "across",
				text: "Primary color",
				answer: "RED",
				startRow: 0,
				startCol: 0,
				length: 3,
			},
			{
				number: 2,
				direction: "down",
				text: "Ocean color",
				answer: "BLUE",
				startRow: 2,
				startCol: 0,
				length: 4,
			},
			{
				number: 3,
				direction: "across",
				text: "Grass color",
				answer: "GREEN",
				startRow: 0,
				startCol: 3,
				length: 5,
			},
		],
	},
	hard: {
		theme: "Countries",
		grid: [
			[
				{
					letter: "",
					isBlack: false,
					number: 1,
					isAcrossStart: true,
					isDownStart: true,
					row: 0,
					col: 0,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 0,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 0,
					col: 2,
				},
				{
					letter: "",
					isBlack: false,
					number: 2,
					isAcrossStart: true,
					isDownStart: false,
					row: 0,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 0,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 0,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: 3,
					isAcrossStart: true,
					isDownStart: false,
					row: 1,
					col: 2,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 1,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 0,
				},
				{
					letter: "",
					isBlack: false,
					number: 4,
					isAcrossStart: false,
					isDownStart: true,
					row: 2,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 2,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 2,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 0,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 2,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 3,
					col: 4,
				},
			],
			[
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 0,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 1,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 2,
				},
				{
					letter: "",
					isBlack: true,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 3,
				},
				{
					letter: "",
					isBlack: false,
					number: null,
					isAcrossStart: false,
					isDownStart: false,
					row: 4,
					col: 4,
				},
			],
		],
		clues: [
			{
				number: 1,
				direction: "across",
				text: "Island nation",
				answer: "JAPAN",
				startRow: 0,
				startCol: 0,
				length: 5,
			},
			{
				number: 2,
				direction: "across",
				text: "European country",
				answer: "FRANCE",
				startRow: 0,
				startCol: 3,
				length: 6,
			},
			{
				number: 3,
				direction: "across",
				text: "African country",
				answer: "EGYPT",
				startRow: 1,
				startCol: 2,
				length: 5,
			},
			{
				number: 4,
				direction: "down",
				text: "South American country",
				answer: "BRAZIL",
				startRow: 2,
				startCol: 1,
				length: 6,
			},
		],
	},
};

export default function CrosswordPage() {
	const { userId, isLoading, error } = useGameAuth();
	const rand = useDailyRandom(userId);

	const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(
		"easy"
	);
	const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
	const [selectedCell, setSelectedCell] = useState<{
		row: number;
		col: number;
	} | null>(null);
	const [direction, setDirection] = useState<"across" | "down">("across");
	const [userAnswers, setUserAnswers] = useState<Map<string, string>>(
		new Map()
	);
	const [startTime, setStartTime] = useState<number>(Date.now());
	const [completed, setCompleted] = useState(false);
	const [showHints, setShowHints] = useState(false);

	useEffect(() => {
		initializePuzzle();
	}, [difficulty, rand]);

	const initializePuzzle = () => {
		const selectedPuzzle = SAMPLE_PUZZLES[difficulty];
		if (!selectedPuzzle) return;

		// Deep copy the puzzle
		const newPuzzle: Puzzle = {
			...selectedPuzzle,
			difficulty,
			grid: selectedPuzzle.grid.map((row) =>
				row.map((cell) => ({ ...cell, letter: "" }))
			),
		};

		setPuzzle(newPuzzle);
		setUserAnswers(new Map());
		setSelectedCell(null);
		setDirection("across");
		setStartTime(Date.now());
		setCompleted(false);
	};

	const handleCellClick = (row: number, col: number) => {
		const cell = puzzle?.grid[row][col];
		if (!cell || cell.isBlack) return;

		if (selectedCell?.row === row && selectedCell?.col === col) {
			// Toggle direction if clicking same cell
			setDirection((prev) => (prev === "across" ? "down" : "across"));
		} else {
			setSelectedCell({ row, col });
			// Auto-determine direction based on clue starts
			const hasAcross = puzzle?.clues.some(
				(clue) =>
					clue.direction === "across" &&
					clue.startRow === row &&
					clue.startCol <= col &&
					col < clue.startCol + clue.length
			);
			const hasDown = puzzle?.clues.some(
				(clue) =>
					clue.direction === "down" &&
					clue.startCol === col &&
					clue.startRow <= row &&
					row < clue.startRow + clue.length
			);

			if (hasAcross && hasDown) {
				// Multiple possibilities, keep current direction
			} else if (hasAcross) {
				setDirection("across");
			} else if (hasDown) {
				setDirection("down");
			}
		}
	};

	const handleKeyPress = (key: string) => {
		if (!selectedCell || !puzzle) return;

		const { row, col } = selectedCell;

		if (key === "Backspace" || key === "Delete") {
			setUserAnswers((prev) => {
				const newAnswers = new Map(prev);
				newAnswers.delete(`${row}-${col}`);
				return newAnswers;
			});
			moveToPreviousCell();
		} else if (key.length === 1 && key.match(/[A-Z]/i)) {
			const upperKey = key.toUpperCase();
			setUserAnswers((prev) => {
				const newAnswers = new Map(prev);
				newAnswers.set(`${row}-${col}`, upperKey);
				return newAnswers;
			});
			moveToNextCell();
		}
	};

	const moveToNextCell = () => {
		if (!selectedCell || !puzzle) return;

		let { row, col } = selectedCell;
		const maxRow = puzzle.grid.length - 1;
		const maxCol = puzzle.grid[0].length - 1;

		do {
			if (direction === "across") {
				col++;
				if (col > maxCol) {
					col = 0;
					row++;
					if (row > maxRow) row = 0;
				}
			} else {
				row++;
				if (row > maxRow) {
					row = 0;
					col++;
					if (col > maxCol) col = 0;
				}
			}
		} while (
			puzzle.grid[row][col].isBlack &&
			(row !== selectedCell.row || col !== selectedCell.col)
		);

		setSelectedCell({ row, col });
	};

	const moveToPreviousCell = () => {
		if (!selectedCell || !puzzle) return;

		let { row, col } = selectedCell;
		const maxRow = puzzle.grid.length - 1;
		const maxCol = puzzle.grid[0].length - 1;

		do {
			if (direction === "across") {
				col--;
				if (col < 0) {
					col = maxCol;
					row--;
					if (row < 0) row = maxRow;
				}
			} else {
				row--;
				if (row < 0) {
					row = maxRow;
					col--;
					if (col < 0) col = maxCol;
				}
			}
		} while (
			puzzle.grid[row][col].isBlack &&
			(row !== selectedCell.row || col !== selectedCell.col)
		);

		setSelectedCell({ row, col });
	};

	const checkCompletion = () => {
		if (!puzzle) return false;

		// Check if all non-black cells are filled
		for (let row = 0; row < puzzle.grid.length; row++) {
			for (let col = 0; col < puzzle.grid[row].length; col++) {
				const cell = puzzle.grid[row][col];
				if (!cell.isBlack && !userAnswers.get(`${row}-${col}`)) {
					return false;
				}
			}
		}

		// Check if answers match clues
		for (const clue of puzzle.clues) {
			let userAnswer = "";
			for (let i = 0; i < clue.length; i++) {
				const row =
					clue.direction === "across"
						? clue.startRow
						: clue.startRow + i;
				const col =
					clue.direction === "across"
						? clue.startCol + i
						: clue.startCol;
				userAnswer += userAnswers.get(`${row}-${col}`) || "";
			}
			if (userAnswer !== clue.answer) {
				return false;
			}
		}

		return true;
	};

	const submitPuzzle = () => {
		if (!puzzle) return;

		const isComplete = checkCompletion();
		if (isComplete && !completed) {
			setCompleted(true);
			const timeTaken = Math.floor((Date.now() - startTime) / 1000);
			const score = calculateScore(
				difficulty,
				timeTaken,
				puzzle.clues.length
			);

			saveScore({
				gameType: "crossword",
				score,
				level:
					difficulty === "easy" ? 1 : difficulty === "medium" ? 2 : 3,
				timeElapsed: timeTaken,
				difficulty,
				timestamp: new Date().toISOString(),
				userId: userId || undefined,
			});
		}
	};

	const calculateScore = (
		diff: string,
		timeSeconds: number,
		cluesCount: number
	): number => {
		const baseScore = diff === "easy" ? 100 : diff === "medium" ? 200 : 300;
		const timeBonus = Math.max(0, 600 - timeSeconds); // Bonus for faster completion
		const clueBonus = cluesCount * 20;
		return baseScore + timeBonus + clueBonus;
	};

	const formatTime = (seconds: number): string => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (
				e.key === "ArrowLeft" &&
				selectedCell &&
				direction === "across"
			) {
				moveToPreviousCell();
			} else if (
				e.key === "ArrowRight" &&
				selectedCell &&
				direction === "across"
			) {
				moveToNextCell();
			} else if (
				e.key === "ArrowUp" &&
				selectedCell &&
				direction === "down"
			) {
				moveToPreviousCell();
			} else if (
				e.key === "ArrowDown" &&
				selectedCell &&
				direction === "down"
			) {
				moveToNextCell();
			} else if (e.key.match(/^[a-zA-Z]$/)) {
				handleKeyPress(e.key);
			} else if (e.key === "Backspace") {
				handleKeyPress("Backspace");
			} else if (e.key === "Enter") {
				submitPuzzle();
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [selectedCell, direction, puzzle]);

	if (!puzzle) {
		return (
			<div className="min-h-screen p-6">
				<GlassCard className="max-w-4xl mx-auto p-6">
					<div className="text-center text-white">
						Loading crossword...
					</div>
				</GlassCard>
			</div>
		);
	}

	const currentTime = completed
		? 0
		: Math.floor((Date.now() - startTime) / 1000);

	return (
		<div className="min-h-screen p-6">
			<GlassCard className="max-w-6xl mx-auto p-6">
				<header className="text-center mb-6">
					<h1 className="text-3xl font-bold text-white mb-2">
						Crossword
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
								disabled={completed}
							>
								{diff}
							</button>
						))}
					</div>
					<p className="text-white/60">Theme: {puzzle.theme}</p>
					{!completed && (
						<p className="text-white/80 mt-2">
							Time: {formatTime(currentTime)}
						</p>
					)}
					{completed && (
						<p className="text-green-400 font-bold">
							Completed in {formatTime(currentTime)}!
						</p>
					)}
				</header>

				<div className="flex gap-6">
					{/* Crossword Grid */}
					<div className="flex-1">
						<div
							className="grid gap-1 max-w-lg mx-auto select-none"
							style={{
								gridTemplateColumns: `repeat(${puzzle.grid[0].length}, 1fr)`,
							}}
						>
							{puzzle.grid.map((row, rowIndex) =>
								row.map((cell, colIndex) => {
									const isSelected =
										selectedCell?.row === rowIndex &&
										selectedCell?.col === colIndex;
									const userLetter =
										userAnswers.get(
											`${rowIndex}-${colIndex}`
										) || "";

									return (
										<div
											key={`${rowIndex}-${colIndex}`}
											className={`
                        relative w-8 h-8 border flex items-center justify-center text-sm font-bold transition-all duration-200 cursor-pointer
                        ${
							cell.isBlack
								? "bg-black border-black"
								: isSelected
								? "border-blue-400 bg-blue-100 shadow-lg"
								: "border-gray-400 bg-white hover:bg-gray-50"
						}
                      `}
											onClick={() =>
												handleCellClick(
													rowIndex,
													colIndex
												)
											}
										>
											{cell.number && (
												<div className="absolute top-0 left-0 text-xs text-gray-600 p-0.5">
													{cell.number}
												</div>
											)}
											{!cell.isBlack && (
												<input
													type="text"
													value={userLetter}
													maxLength={1}
													className="w-full h-full text-center bg-transparent border-none outline-none uppercase"
													onChange={(e) =>
														handleKeyPress(
															e.target.value
														)
													}
													readOnly
												/>
											)}
										</div>
									);
								})
							)}
						</div>

						<div className="flex justify-center gap-4 mt-6">
							<button
								onClick={() => setDirection("across")}
								className={`px-4 py-2 rounded-lg transition-colors ${
									direction === "across"
										? "bg-blue-500 text-white"
										: "bg-white/20 text-white hover:bg-white/30"
								}`}
							>
								Across
							</button>
							<button
								onClick={() => setDirection("down")}
								className={`px-4 py-2 rounded-lg transition-colors ${
									direction === "down"
										? "bg-blue-500 text-white"
										: "bg-white/20 text-white hover:bg-white/30"
								}`}
							>
								Down
							</button>
							<button
								onClick={() => setShowHints(!showHints)}
								className="px-4 py-2 bg-yellow-500/20 text-yellow-300 rounded-lg hover:bg-yellow-500/30 transition-colors"
							>
								{showHints ? "Hide" : "Show"} Hints
							</button>
						</div>
					</div>

					{/* Clues */}
					<div className="w-80">
						<div className="mb-4">
							<h3 className="text-xl font-bold text-white mb-3">
								Across
							</h3>
							<div className="space-y-2 max-h-40 overflow-y-auto">
								{puzzle.clues
									.filter(
										(clue) => clue.direction === "across"
									)
									.map((clue) => (
										<div
											key={`across-${clue.number}`}
											className="flex gap-2"
										>
											<span className="text-blue-400 font-bold min-w-[20px]">
												{clue.number}
											</span>
											<span className="text-white/90 text-sm">
												{showHints || completed
													? clue.answer
													: clue.text}
											</span>
										</div>
									))}
							</div>
						</div>

						<div>
							<h3 className="text-xl font-bold text-white mb-3">
								Down
							</h3>
							<div className="space-y-2 max-h-40 overflow-y-auto">
								{puzzle.clues
									.filter((clue) => clue.direction === "down")
									.map((clue) => (
										<div
											key={`down-${clue.number}`}
											className="flex gap-2"
										>
											<span className="text-red-400 font-bold min-w-[20px]">
												{clue.number}
											</span>
											<span className="text-white/90 text-sm">
												{showHints || completed
													? clue.answer
													: clue.text}
											</span>
										</div>
									))}
							</div>
						</div>

						<div className="mt-6 text-center">
							<button
								onClick={submitPuzzle}
								className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
								disabled={completed}
							>
								Check Solution
							</button>
							{completed && (
								<div className="mt-4 text-green-400 font-bold">
									🎉 Puzzle Completed!
								</div>
							)}
						</div>
					</div>
				</div>

				<div className="text-center mt-6">
					<p className="text-white/60 text-sm">
						Use arrow keys to navigate, type letters to fill, Enter
						to check solution
					</p>
				</div>
			</GlassCard>
		</div>
	);
}
