// Adaptive difficulty system for MindMender games
// Adjusts game difficulty based on player performance

export interface PlayerPerformance {
	gameType: string;
	score: number;
	timeElapsed?: number;
	accuracy?: number;
	level?: number;
	difficulty?: "easy" | "medium" | "hard";
	completed: boolean;
	timestamp: string;
}

export interface DifficultyState {
	currentDifficulty: "easy" | "medium" | "hard";
	performanceHistory: PlayerPerformance[];
	consecutiveSuccesses: number;
	consecutiveFailures: number;
	averageScore: number;
	averageTime: number;
	confidenceLevel: number; // 0-1, how confident we are in current difficulty
	lastAdjustment: string;
}

const DIFFICULTY_THRESHOLDS = {
	easy: { minScore: 0, maxScore: 50, targetTime: 60 },
	medium: { minScore: 40, maxScore: 80, targetTime: 45 },
	hard: { minScore: 70, maxScore: 100, targetTime: 30 },
};

const STORAGE_KEY = "mindmender_difficulty";

export function getDifficultyState(gameType: string): DifficultyState {
	try {
		const stored = localStorage.getItem(`${STORAGE_KEY}_${gameType}`);
		if (stored) {
			const state = JSON.parse(stored);
			// Clean old performance history (keep last 20 games)
			if (state.performanceHistory.length > 20) {
				state.performanceHistory = state.performanceHistory.slice(-20);
			}
			return state;
		}
	} catch (error) {
		console.error("Failed to load difficulty state:", error);
	}

	// Return default state
	return {
		currentDifficulty: "easy",
		performanceHistory: [],
		consecutiveSuccesses: 0,
		consecutiveFailures: 0,
		averageScore: 0,
		averageTime: 0,
		confidenceLevel: 0.5,
		lastAdjustment: new Date().toISOString(),
	};
}

export function saveDifficultyState(
	gameType: string,
	state: DifficultyState
): void {
	try {
		localStorage.setItem(
			`${STORAGE_KEY}_${gameType}`,
			JSON.stringify(state)
		);
	} catch (error) {
		console.error("Failed to save difficulty state:", error);
	}
}

export function updateDifficulty(
	gameType: string,
	performance: PlayerPerformance
): DifficultyState {
	const state = getDifficultyState(gameType);

	// Add new performance to history
	state.performanceHistory.push(performance);

	// Calculate metrics
	const recentGames = state.performanceHistory.slice(-5); // Last 5 games
	const successRate =
		recentGames.filter((p) => p.completed).length / recentGames.length;

	// Update averages
	const allScores = state.performanceHistory.map((p) => p.score);
	state.averageScore =
		allScores.reduce((sum, score) => sum + score, 0) / allScores.length;

	const timedGames = state.performanceHistory.filter((p) => p.timeElapsed);
	if (timedGames.length > 0) {
		state.averageTime =
			timedGames.reduce((sum, p) => sum + (p.timeElapsed || 0), 0) /
			timedGames.length;
	}

	// Update consecutive successes/failures
	if (performance.completed) {
		state.consecutiveSuccesses++;
		state.consecutiveFailures = 0;
	} else {
		state.consecutiveFailures++;
		state.consecutiveSuccesses = 0;
	}

	// Determine if difficulty should be adjusted
	const shouldAdjust = shouldAdjustDifficulty(
		state,
		performance,
		successRate
	);

	if (shouldAdjust) {
		const newDifficulty = calculateNewDifficulty(
			state,
			performance,
			successRate
		);
		if (newDifficulty !== state.currentDifficulty) {
			state.currentDifficulty = newDifficulty;
			state.lastAdjustment = new Date().toISOString();
			state.confidenceLevel = Math.min(1, state.confidenceLevel + 0.1);
		}
	}

	// Update confidence level
	updateConfidenceLevel(state);

	saveDifficultyState(gameType, state);
	return state;
}

function shouldAdjustDifficulty(
	state: DifficultyState,
	performance: PlayerPerformance,
	successRate: number
): boolean {
	// Adjust if we have enough data (at least 3 games)
	if (state.performanceHistory.length < 3) return false;

	// Adjust if consecutive pattern (3+ successes or failures)
	if (state.consecutiveSuccesses >= 3 || state.consecutiveFailures >= 2)
		return true;

	// Adjust if success rate is consistently high or low
	if (successRate >= 0.8 || successRate <= 0.3) return true;

	// Adjust if score is consistently above/below thresholds
	const threshold = DIFFICULTY_THRESHOLDS[state.currentDifficulty];
	if (
		state.averageScore > threshold.maxScore * 1.2 ||
		state.averageScore < threshold.minScore * 0.8
	) {
		return true;
	}

	// Don't adjust too frequently (wait at least 30 minutes between adjustments)
	const timeSinceLastAdjustment =
		Date.now() - new Date(state.lastAdjustment).getTime();
	if (timeSinceLastAdjustment < 30 * 60 * 1000) return false;

	return false;
}

function calculateNewDifficulty(
	state: DifficultyState,
	performance: PlayerPerformance,
	successRate: number
): "easy" | "medium" | "hard" {
	const current = state.currentDifficulty;
	const score = performance.score;
	const threshold = DIFFICULTY_THRESHOLDS[current];

	// Increase difficulty
	if (
		state.consecutiveSuccesses >= 3 ||
		successRate >= 0.8 ||
		score > threshold.maxScore * 1.1
	) {
		if (current === "easy") return "medium";
		if (current === "medium") return "hard";
	}

	// Decrease difficulty
	if (
		state.consecutiveFailures >= 2 ||
		successRate <= 0.3 ||
		score < threshold.minScore * 0.9
	) {
		if (current === "hard") return "medium";
		if (current === "medium") return "easy";
	}

	return current;
}

function updateConfidenceLevel(state: DifficultyState): void {
	const recentGames = state.performanceHistory.slice(-10);
	if (recentGames.length < 5) {
		state.confidenceLevel = 0.5;
		return;
	}

	const scores = recentGames.map((p) => p.score);
	const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
	const variance =
		scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) /
		scores.length;
	const stdDev = Math.sqrt(variance);

	// Higher confidence if low variance (consistent performance)
	state.confidenceLevel = Math.max(0.1, Math.min(1, 1 - stdDev / mean));
}

export function getDifficultySettings(
	gameType: string,
	difficulty: "easy" | "medium" | "hard"
): Record<string, Record<string, number | string>> {
	console.log("[DEBUG] getDifficultySettings called with:", {
		gameType,
		difficulty,
	});
	const baseSettings = {
		easy: {},
		medium: {},
		hard: {},
	};

	// Game-specific difficulty settings
	switch (gameType) {
		case "memory-matrix":
			return {
				easy: { gridSize: 3, sequenceLength: 3 },
				medium: { gridSize: 4, sequenceLength: 4 },
				hard: { gridSize: 5, sequenceLength: 6 },
			} as Record<string, Record<string, number>>;
		case "simon-game":
			return {
				easy: { colors: 3, speed: 1000 },
				medium: { colors: 4, speed: 800 },
				hard: { colors: 4, speed: 600 },
			} as Record<string, Record<string, number>>;
		case "sudoku":
			return {
				easy: { givens: 45 },
				medium: { givens: 35 },
				hard: { givens: 25 },
			} as Record<string, Record<string, number>>;
		case "word-search":
			return {
				easy: { gridSize: 10, words: 5 },
				medium: { gridSize: 12, words: 8 },
				hard: { gridSize: 15, words: 12 },
			} as Record<string, Record<string, number>>;
		default:
			return baseSettings as Record<
				string,
				Record<string, number | string>
			>;
	}
}

export function resetDifficulty(gameType: string): void {
	try {
		localStorage.removeItem(`${STORAGE_KEY}_${gameType}`);
	} catch (error) {
		console.error("Failed to reset difficulty:", error);
	}
}

export function getDifficultyRecommendation(gameType: string): {
	difficulty: "easy" | "medium" | "hard";
	reason: string;
} {
	const state = getDifficultyState(gameType);

	if (state.performanceHistory.length === 0) {
		return {
			difficulty: "easy",
			reason: "New player - starting with easy difficulty",
		};
	}

	const recentPerformance = state.performanceHistory.slice(-3);
	const avgScore =
		recentPerformance.reduce((sum, p) => sum + p.score, 0) /
		recentPerformance.length;

	if (avgScore < 30) {
		return { difficulty: "easy", reason: "Based on recent performance" };
	} else if (avgScore < 60) {
		return { difficulty: "medium", reason: "Based on recent performance" };
	} else {
		return { difficulty: "hard", reason: "Based on recent performance" };
	}
}
