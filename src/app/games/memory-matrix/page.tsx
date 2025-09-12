"use client";
import { useEffect, useMemo, useState, useCallback } from "react";
import { saveScore } from "@/lib/scoring";
import { useGameAuth } from "@/hooks/useGameAuth";
import { useDailyRandom } from "@/hooks/useDailyRandom";
import {
	getDifficultyState,
	updateDifficulty,
	getDifficultySettings,
} from "@/lib/adaptive-difficulty";
import GlassCard from "@/components/GlassCard";

export const dynamic = "force-dynamic";

export default function MemoryMatrixPage() {
	const { userId, isLoading, error } = useGameAuth();
	const rand = useDailyRandom(userId);

	const [difficultyState, setDifficultyState] = useState(() =>
		getDifficultyState("memory-matrix")
	);
	const difficultySettings = useMemo(
		() =>
			getDifficultySettings(
				"memory-matrix",
				difficultyState.currentDifficulty
			),
		[difficultyState.currentDifficulty]
	);

	const [gridSize] = useState<number>(Number(difficultySettings.gridSize || 4));
	const [sequence, setSequence] = useState<number[]>([]);
	const [userSequence, setUserSequence] = useState<number[]>([]);
	const [showingSequence, setShowingSequence] = useState(true);
	const [level, setLevel] = useState(1);
	const [message, setMessage] = useState("Watch the pattern");
	const [activeCell, setActiveCell] = useState<number | null>(null);
	const [gameOver, setGameOver] = useState(false);

	
		const generateNewSequence = useCallback(() => {
			const totalCells = gridSize * gridSize;
			const sequenceLength = Math.min(
				Number(difficultySettings.sequenceLength || level + 2),
				totalCells
			);
			const newSequence: number[] = [];
			const used = new Set<number>();
	
			while (newSequence.length < sequenceLength) {
				const cell = Math.floor(rand() * totalCells);
				if (!used.has(cell)) {
					used.add(cell);
					newSequence.push(cell);
				}
			}
	
			setSequence(newSequence);
			setUserSequence([]);
			setShowingSequence(true);
			setMessage("Watch the pattern");
			setActiveCell(null);
			setGameOver(false);
	
			// Show sequence
			showSequence(newSequence);
		}, [gridSize, difficultySettings, level, rand]);
	
		useEffect(() => {
			generateNewSequence();
		}, [rand, level, generateNewSequence]);
	const showSequence = (seq: number[]) => {
		let index = 0;
		const showNext = () => {
			if (index < seq.length) {
				setActiveCell(seq[index]);
				setTimeout(() => {
					setActiveCell(null);
					index++;
					setTimeout(showNext, 300);
				}, 600);
			} else {
				setShowingSequence(false);
				setMessage("Now reproduce the pattern");
			}
		};
		setTimeout(showNext, 1000);
	};

	const handleCellClick = async (cellIndex: number) => {
		if (showingSequence || gameOver) return;

		const newUserSequence = [...userSequence, cellIndex];
		setUserSequence(newUserSequence);

		// Check if this cell is correct in sequence
		const expectedIndex = newUserSequence.length - 1;
		if (cellIndex !== sequence[expectedIndex]) {
			// Wrong cell clicked
			setGameOver(true);
			setMessage(
				`Incorrect! You reached level ${level}. Try again tomorrow!`
			);

			// Update adaptive difficulty with try-catch
			try {
				const performance = {
					gameType: "memory-matrix" as const,
					score: level,
					level: level,
					accuracy: (expectedIndex / sequence.length) * 100,
					completed: false,
					timestamp: new Date().toISOString(),
				};
				const newState = updateDifficulty("memory-matrix", performance);
				setDifficultyState(newState);
			} catch (e) {
				console.error("Difficulty update failed:", e);
				setDifficultyState({
					...difficultyState,
					currentDifficulty: "easy",
				});
				setMessage("Fallback zu easy Difficulty");
			}

			const scoreData = {
				gameType: "memory-matrix" as const,
				score: level,
				level: level,
				accuracy: (expectedIndex / sequence.length) * 100,
				timestamp: new Date().toISOString(),
				userId: userId || undefined,
			};
			const success = await saveScore(scoreData);
			setMessage(
				success
					? "Score gespeichert"
					: "Score lokal gespeichert – Sync später"
			);
			return;
		}

		// Correct cell
		if (newUserSequence.length === sequence.length) {
			// Completed sequence successfully
			setLevel((prev: number) => prev + 1);
			setMessage(`Great! Level ${level + 1} coming up...`);

			// Update adaptive difficulty with try-catch
			try {
				const performance = {
					gameType: "memory-matrix" as const,
					score: level + 1,
					level: level + 1,
					accuracy: 100,
					completed: true,
					timestamp: new Date().toISOString(),
				};
				const newState = updateDifficulty("memory-matrix", performance);
				setDifficultyState(newState);
			} catch (e) {
				console.error("Difficulty update failed:", e);
				setDifficultyState({
					...difficultyState,
					currentDifficulty: "easy",
				});
				setMessage("Fallback zu easy Difficulty");
			}

			const scoreData = {
				gameType: "memory-matrix" as const,
				score: level + 1,
				level: level + 1,
				accuracy: 100,
				timestamp: new Date().toISOString(),
				userId: userId || undefined,
			};
			const success = await saveScore(scoreData);
			setMessage(
				success
					? "Score gespeichert"
					: "Score lokal gespeichert – Sync später"
			);

			setTimeout(() => {
				generateNewSequence();
			}, 1500);
		}
	};

	const renderGrid = () => {
		const cells = [];
		for (let i = 0; i < gridSize * gridSize; i++) {
			const isActive = activeCell === i;
			const isUserSelected = userSequence.includes(i);
			const isCorrect = sequence
				.slice(0, userSequence.length)
				.includes(i);

			cells.push(
				<button
					key={i}
					onClick={async () => await handleCellClick(i)}
					className={`
						w-16 h-16 border-2 rounded-lg transition-all duration-200
						${
							isActive
								? "bg-blue-400 border-blue-300 shadow-lg"
								: isUserSelected
								? isCorrect
									? "bg-green-400 border-green-300"
									: "bg-red-400 border-red-300"
								: "bg-white/10 border-white/20 hover:bg-white/20"
						}
						disabled:opacity-50
					`}
					disabled={showingSequence || gameOver}
				/>
			);
		}
		return cells;
	};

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
			<GlassCard className="max-w-2xl mx-auto p-6">
				<header className="text-center mb-6">
					<h1 className="text-3xl font-bold text-white mb-2">
						Memory Matrix
					</h1>
					<p className="text-white/80">Level {level}</p>
					<p className="text-white/60">
						Difficulty: {difficultyState.currentDifficulty}
					</p>
					<p className="text-white/60 mt-2">{message}</p>
				</header>

				<div className="flex justify-center mb-6">
					<div
						className="grid gap-2"
						style={{
							gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
						}}
					>
						{renderGrid()}
					</div>
				</div>

				<div className="text-center">
					<p className="text-white/60 text-sm">
						Watch the pattern, then click the cells in the same
						order
					</p>
					{gameOver && (
						<button
							onClick={() => {
								setLevel(1);
								setGameOver(false);
							}}
							className="mt-4 px-6 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
						>
							Play Again
						</button>
					)}
				</div>
			</GlassCard>
		</div>
	);
}
