import { getBrowserSupabase } from "@/lib/supabase/client";

// Local storage based scoring system with optional Supabase sync
export interface GameScore {
	gameType:
		| "memory-match"
		| "sequence-recall"
		| "attention-grid"
		| "memory-matrix"
		| "simon-game"
		| "n-back"
		| "matching-pairs"
		| "word-search"
		| "math-challenge"
		| "sudoku"
		| "crossword";
	score: number;
	level?: number;
	moves?: number;
	accuracy?: number;
	timeElapsed?: number; // For timed games
	difficulty?: "easy" | "medium" | "hard";
	theme?: string; // For themed games
	timestamp: string;
	userId?: string;
}

export interface UserStats {
	totalGamesPlayed: number;
	currentStreak: number;
	longestStreak: number;
	bestScores: Record<string, number>;
	achievements: string[];
	lastPlayed: string;
	totalXP: number;
	currentLevel: number;
	xpToNextLevel: number;
}

const STORAGE_KEYS = {
	SCORES: "mindmender_scores",
	STATS: "mindmender_stats",
	ACHIEVEMENTS: "mindmender_achievements",
};

// XP System
export function calculateXP(score: GameScore): number {
	console.log("[DEBUG] calculateXP called with score:", score);
	const baseXP = score.score;

	// Difficulty multiplier
	const difficultyMultiplier =
		score.difficulty === "easy"
			? 1
			: score.difficulty === "medium"
			? 1.5
			: 2;

	// Accuracy bonus
	const accuracyBonus = score.accuracy
		? (score.accuracy / 100) * baseXP * 0.5
		: 0;

	// Time bonus for timed games
	const timeBonus =
		score.timeElapsed && score.timeElapsed < 60
			? (60 - score.timeElapsed) * 2
			: 0;

	return Math.round(
		(baseXP + accuracyBonus + timeBonus) * difficultyMultiplier
	);
}

export function getLevelFromXP(totalXP: number): number {
	// Level calculation: Each level requires more XP
	let level = 1;
	let xpRequired = 100; // XP needed for level 2

	while (totalXP >= xpRequired && level < 100) {
		totalXP -= xpRequired;
		level++;
		xpRequired = Math.floor(xpRequired * 1.2); // Increasing XP requirements
	}

	return level;
}

export function getXPForNextLevel(currentLevel: number): number {
	let xpRequired = 100;
	for (let i = 2; i <= currentLevel + 1; i++) {
		xpRequired = Math.floor(xpRequired * 1.2);
	}
	return xpRequired;
}

export function getLevelProgress(
	currentXP: number,
	currentLevel: number
): { currentLevelXP: number; nextLevelXP: number; progressPercent: number } {
	let totalXPForCurrentLevel = 0;
	let xpRequired = 100;

	for (let i = 2; i <= currentLevel; i++) {
		totalXPForCurrentLevel += xpRequired;
		xpRequired = Math.floor(xpRequired * 1.2);
	}

	const currentLevelXP = currentXP - totalXPForCurrentLevel;
	const nextLevelXP = xpRequired;
	const progressPercent = Math.round((currentLevelXP / nextLevelXP) * 100);

	return { currentLevelXP, nextLevelXP, progressPercent };
}

export async function saveScore(score: GameScore): Promise<boolean> {
	try {
		// Always save locally
		const existingScores = getScores();
		const newScores = [...existingScores, score];
		localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(newScores));

		// Update user stats with XP
		updateUserStats(score);

		// Try Supabase sync if userId present
		if (score.userId) {
			const supabase = getBrowserSupabase();
			const { error: supabaseError } = await supabase
				.from("scores")
				.insert(score);
			if (supabaseError) {
				console.error("Supabase save failed:", supabaseError);
				// Still return true as local save succeeded
			}
		}

		return true;
	} catch (error) {
		console.error("Failed to save score:", error);
		// Fallback: ensure local save
		try {
			const existingScores = getScores();
			const newScores = [...existingScores, score];
			localStorage.setItem(
				STORAGE_KEYS.SCORES,
				JSON.stringify(newScores)
			);
			updateUserStats(score);
		} catch (localError) {
			console.error("Local fallback failed:", localError);
		}
		return false;
	}
}

export function getScores(): GameScore[] {
	try {
		const scores = localStorage.getItem(STORAGE_KEYS.SCORES);
		return scores ? JSON.parse(scores) : [];
	} catch (error) {
		console.error("Failed to get scores:", error);
		return [];
	}
}

export function getUserStats(): UserStats {
	try {
		const stats = localStorage.getItem(STORAGE_KEYS.STATS);
		return stats
			? JSON.parse(stats)
			: {
					totalGamesPlayed: 0,
					currentStreak: 0,
					longestStreak: 0,
					bestScores: {},
					achievements: [],
					lastPlayed: "",
					totalXP: 0,
					currentLevel: 1,
					xpToNextLevel: 100,
			  };
	} catch (error) {
		console.error("Failed to get user stats:", error);
		return {
			totalGamesPlayed: 0,
			currentStreak: 0,
			longestStreak: 0,
			bestScores: {},
			achievements: [],
			lastPlayed: "",
			totalXP: 0,
			currentLevel: 1,
			xpToNextLevel: 100,
		};
	}
}

function updateUserStats(score: GameScore): void {
	const stats = getUserStats();
	const today = new Date().toDateString();
	const lastPlayed = new Date(stats.lastPlayed).toDateString();

	// Update total games played
	stats.totalGamesPlayed += 1;

	// Update streak
	if (lastPlayed === today) {
		// Already played today, no streak change
	} else if (lastPlayed === new Date(Date.now() - 86400000).toDateString()) {
		// Played yesterday, increment streak
		stats.currentStreak += 1;
	} else {
		// Missed a day, reset streak
		stats.currentStreak = 1;
	}

	// Update longest streak
	stats.longestStreak = Math.max(stats.longestStreak, stats.currentStreak);

	// Update best scores
	const gameKey = score.gameType;
	if (!stats.bestScores[gameKey] || score.score > stats.bestScores[gameKey]) {
		stats.bestScores[gameKey] = score.score;
	}

	// Update XP and level
	const earnedXP = calculateXP(score);
	stats.totalXP += earnedXP;
	stats.currentLevel = getLevelFromXP(stats.totalXP);
	stats.xpToNextLevel = getXPForNextLevel(stats.currentLevel);

	// Update last played
	stats.lastPlayed = score.timestamp;

	// Check for achievements
	checkAchievements(stats);

	localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
}

function checkAchievements(stats: UserStats): void {
	const achievements = getAchievements();
	const newAchievements: string[] = [];

	// Existing achievements
	if (stats.totalGamesPlayed === 1 && !achievements.includes("first-game")) {
		newAchievements.push("first-game");
	}

	if (stats.currentStreak >= 7 && !achievements.includes("week-streak")) {
		newAchievements.push("week-streak");
	}

	if (stats.currentStreak >= 30 && !achievements.includes("month-streak")) {
		newAchievements.push("month-streak");
	}

	if (stats.totalGamesPlayed >= 100 && !achievements.includes("centurion")) {
		newAchievements.push("centurion");
	}

	// Level-based achievements
	if (stats.currentLevel >= 5 && !achievements.includes("level-5")) {
		newAchievements.push("level-5");
	}

	if (stats.currentLevel >= 10 && !achievements.includes("level-10")) {
		newAchievements.push("level-10");
	}

	if (stats.currentLevel >= 25 && !achievements.includes("level-25")) {
		newAchievements.push("level-25");
	}

	// XP-based achievements
	if (stats.totalXP >= 1000 && !achievements.includes("xp-1000")) {
		newAchievements.push("xp-1000");
	}

	if (stats.totalXP >= 5000 && !achievements.includes("xp-5000")) {
		newAchievements.push("xp-5000");
	}

	if (stats.totalXP >= 10000 && !achievements.includes("xp-10000")) {
		newAchievements.push("xp-10000");
	}

	// Game-specific achievements
	const scores = getScores();

	// Sudoku achievements
	const sudokuGames = scores.filter((s) => s.gameType === "sudoku");
	if (sudokuGames.length >= 10 && !achievements.includes("sudoku-master")) {
		newAchievements.push("sudoku-master");
	}
	if (
		sudokuGames.some((s) => s.difficulty === "hard" && s.score > 200) &&
		!achievements.includes("sudoku-hard")
	) {
		newAchievements.push("sudoku-hard");
	}

	// Simon Game achievements
	const simonGames = scores.filter((s) => s.gameType === "simon-game");
	if (simonGames.length >= 10 && !achievements.includes("simon-master")) {
		newAchievements.push("simon-master");
	}
	if (
		simonGames.some((s) => s.score >= 15) &&
		!achievements.includes("simon-15")
	) {
		newAchievements.push("simon-15");
	}

	// Word Search achievements
	const wordSearchGames = scores.filter((s) => s.gameType === "word-search");
	if (
		wordSearchGames.length >= 10 &&
		!achievements.includes("word-search-master")
	) {
		newAchievements.push("word-search-master");
	}
	if (
		wordSearchGames.some((s) => s.timeElapsed && s.timeElapsed < 120) &&
		!achievements.includes("word-search-speed")
	) {
		newAchievements.push("word-search-speed");
	}

	// Math Challenge achievements
	const mathGames = scores.filter((s) => s.gameType === "math-challenge");
	if (mathGames.length >= 10 && !achievements.includes("math-master")) {
		newAchievements.push("math-master");
	}
	if (
		mathGames.some((s) => s.accuracy === 100) &&
		!achievements.includes("math-perfect")
	) {
		newAchievements.push("math-perfect");
	}

	// N-back achievements
	const nBackGames = scores.filter((s) => s.gameType === "n-back");
	if (nBackGames.length >= 10 && !achievements.includes("n-back-master")) {
		newAchievements.push("n-back-master");
	}
	if (
		nBackGames.some((s) => s.score >= 80) &&
		!achievements.includes("n-back-expert")
	) {
		newAchievements.push("n-back-expert");
	}

	// Crossword achievements
	const crosswordGames = scores.filter((s) => s.gameType === "crossword");
	if (
		crosswordGames.length >= 10 &&
		!achievements.includes("crossword-master")
	) {
		newAchievements.push("crossword-master");
	}
	if (
		crosswordGames.some((s) => s.difficulty === "hard") &&
		!achievements.includes("crossword-hard")
	) {
		newAchievements.push("crossword-hard");
	}

	// Matching Pairs achievements
	const matchingGames = scores.filter((s) => s.gameType === "matching-pairs");
	if (
		matchingGames.length >= 10 &&
		!achievements.includes("matching-master")
	) {
		newAchievements.push("matching-master");
	}
	if (
		matchingGames.some((s) => s.moves && s.moves <= 20) &&
		!achievements.includes("matching-speed")
	) {
		newAchievements.push("matching-speed");
	}

	if (newAchievements.length > 0) {
		const updatedAchievements = [...achievements, ...newAchievements];
		localStorage.setItem(
			STORAGE_KEYS.ACHIEVEMENTS,
			JSON.stringify(updatedAchievements)
		);
		stats.achievements = updatedAchievements;
	}
}

export function getAchievements(): string[] {
	try {
		const achievements = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
		return achievements ? JSON.parse(achievements) : [];
	} catch (error) {
		console.error("Failed to get achievements:", error);
		return [];
	}
}

export function getAchievementData() {
	const achievements = getAchievements();
	const stats = getUserStats();

	return [
		{
			id: "first-game",
			title: "Getting Started",
			description: "Play your first game",
			icon: "🎮",
			unlocked: achievements.includes("first-game"),
		},
		{
			id: "week-streak",
			title: "Week Warrior",
			description: "Play for 7 days in a row",
			icon: "🔥",
			unlocked: achievements.includes("week-streak"),
			progress: Math.min(stats.currentStreak, 7),
			maxProgress: 7,
		},
		{
			id: "month-streak",
			title: "Consistency Master",
			description: "Play for 30 days in a row",
			icon: "💎",
			unlocked: achievements.includes("month-streak"),
			progress: Math.min(stats.currentStreak, 30),
			maxProgress: 30,
		},
		{
			id: "centurion",
			title: "Centurion",
			description: "Play 100 games total",
			icon: "🏆",
			unlocked: achievements.includes("centurion"),
			progress: Math.min(stats.totalGamesPlayed, 100),
			maxProgress: 100,
		},
		{
			id: "level-5",
			title: "Rising Star",
			description: "Reach level 5",
			icon: "⭐",
			unlocked: achievements.includes("level-5"),
		},
		{
			id: "level-10",
			title: "Brain Champion",
			description: "Reach level 10",
			icon: "👑",
			unlocked: achievements.includes("level-10"),
		},
		{
			id: "level-25",
			title: "Mind Master",
			description: "Reach level 25",
			icon: "🧠",
			unlocked: achievements.includes("level-25"),
		},
		{
			id: "xp-1000",
			title: "XP Explorer",
			description: "Earn 1,000 XP",
			icon: "⚡",
			unlocked: achievements.includes("xp-1000"),
		},
		{
			id: "xp-5000",
			title: "XP Warrior",
			description: "Earn 5,000 XP",
			icon: "⚔️",
			unlocked: achievements.includes("xp-5000"),
		},
		{
			id: "xp-10000",
			title: "XP Legend",
			description: "Earn 10,000 XP",
			icon: "🌟",
			unlocked: achievements.includes("xp-10000"),
		},
		// Game-specific achievements
		{
			id: "sudoku-master",
			title: "Sudoku Master",
			description: "Complete 10 Sudoku puzzles",
			icon: "🔢",
			unlocked: achievements.includes("sudoku-master"),
		},
		{
			id: "sudoku-hard",
			title: "Sudoku Expert",
			description: "Complete a hard Sudoku puzzle",
			icon: "🧩",
			unlocked: achievements.includes("sudoku-hard"),
		},
		{
			id: "simon-master",
			title: "Simon Master",
			description: "Play Simon Game 10 times",
			icon: "🎨",
			unlocked: achievements.includes("simon-master"),
		},
		{
			id: "simon-15",
			title: "Simon Champion",
			description: "Reach level 15 in Simon Game",
			icon: "🏆",
			unlocked: achievements.includes("simon-15"),
		},
		{
			id: "word-search-master",
			title: "Word Search Master",
			description: "Complete 10 word searches",
			icon: "🔍",
			unlocked: achievements.includes("word-search-master"),
		},
		{
			id: "word-search-speed",
			title: "Speed Reader",
			description: "Complete a word search in under 2 minutes",
			icon: "⚡",
			unlocked: achievements.includes("word-search-speed"),
		},
		{
			id: "math-master",
			title: "Math Master",
			description: "Complete 10 math challenges",
			icon: "➕",
			unlocked: achievements.includes("math-master"),
		},
		{
			id: "math-perfect",
			title: "Math Perfect",
			description: "Get 100% accuracy in a math challenge",
			icon: "💯",
			unlocked: achievements.includes("math-perfect"),
		},
		{
			id: "n-back-master",
			title: "N-Back Master",
			description: "Complete 10 N-back sessions",
			icon: "🧠",
			unlocked: achievements.includes("n-back-master"),
		},
		{
			id: "n-back-expert",
			title: "N-Back Expert",
			description: "Score 80+ in N-back training",
			icon: "🎯",
			unlocked: achievements.includes("n-back-expert"),
		},
		{
			id: "crossword-master",
			title: "Crossword Master",
			description: "Complete 10 crossword puzzles",
			icon: "📝",
			unlocked: achievements.includes("crossword-master"),
		},
		{
			id: "crossword-hard",
			title: "Crossword Expert",
			description: "Complete a hard crossword puzzle",
			icon: "📰",
			unlocked: achievements.includes("crossword-hard"),
		},
		{
			id: "matching-master",
			title: "Matching Master",
			description: "Complete 10 matching pair games",
			icon: "🎴",
			unlocked: achievements.includes("matching-master"),
		},
		{
			id: "matching-speed",
			title: "Matching Speed",
			description: "Complete matching pairs in 20 moves or less",
			icon: "🚀",
			unlocked: achievements.includes("matching-speed"),
		},
	];
}

// Rest of the file remains the same...
export function getDetailedStats() {
	const scores = getScores();
	const stats = getUserStats();

	// Group scores by game type
	const gameStats: Record<
		string,
		{
			totalGames: number;
			averageScore: number;
			bestScore: number;
			totalTime: number;
			averageTime: number;
			recentScores: number[];
			scoreImprovement: number;
			timeImprovement: number;
		}
	> = {};

	const gameTypes = [
		"memory-match",
		"sequence-recall",
		"attention-grid",
		"memory-matrix",
		"simon-game",
		"n-back",
		"matching-pairs",
		"word-search",
		"math-challenge",
		"sudoku",
		"crossword",
	];

	gameTypes.forEach((gameType) => {
		const gameScores = scores.filter((s) => s.gameType === gameType);
		if (gameScores.length === 0) return;

		const totalScore = gameScores.reduce((sum, s) => sum + s.score, 0);
		const averageScore = Math.round(totalScore / gameScores.length);
		const bestScore = Math.max(...gameScores.map((s) => s.score));

		const scoresWithTime = gameScores.filter((s) => s.timeElapsed);
		const totalTime = scoresWithTime.reduce(
			(sum, s) => sum + (s.timeElapsed || 0),
			0
		);
		const averageTime =
			scoresWithTime.length > 0
				? Math.round(totalTime / scoresWithTime.length)
				: 0;

		// Get recent scores (last 10 games)
		const recentScores = gameScores
			.sort(
				(a, b) =>
					new Date(b.timestamp).getTime() -
					new Date(a.timestamp).getTime()
			)
			.slice(0, 10)
			.map((s) => s.score);

		// Calculate improvement (compare first half vs second half of games)
		let scoreImprovement = 0;
		let timeImprovement = 0;
		if (gameScores.length >= 6) {
			const midPoint = Math.floor(gameScores.length / 2);
			const firstHalf = gameScores.slice(0, midPoint);
			const secondHalf = gameScores.slice(midPoint);

			const firstHalfAvg =
				firstHalf.reduce((sum, s) => sum + s.score, 0) /
				firstHalf.length;
			const secondHalfAvg =
				secondHalf.reduce((sum, s) => sum + s.score, 0) /
				secondHalf.length;
			scoreImprovement = Math.round(
				((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100
			);

			const firstHalfTime =
				firstHalf
					.filter((s) => s.timeElapsed)
					.reduce((sum, s) => sum + (s.timeElapsed || 0), 0) /
				firstHalf.filter((s) => s.timeElapsed).length;
			const secondHalfTime =
				secondHalf
					.filter((s) => s.timeElapsed)
					.reduce((sum, s) => sum + (s.timeElapsed || 0), 0) /
				secondHalf.filter((s) => s.timeElapsed).length;
			if (firstHalfTime > 0 && secondHalfTime > 0) {
				timeImprovement = Math.round(
					((firstHalfTime - secondHalfTime) / firstHalfTime) * 100
				);
			}
		}

		gameStats[gameType] = {
			totalGames: gameScores.length,
			averageScore,
			bestScore,
			totalTime,
			averageTime,
			recentScores,
			scoreImprovement,
			timeImprovement,
		};
	});

	return {
		overall: stats,
		games: gameStats,
		recentActivity: scores
			.sort(
				(a, b) =>
					new Date(b.timestamp).getTime() -
					new Date(a.timestamp).getTime()
			)
			.slice(0, 20),
	};
}

export function getWeeklyProgress() {
	const scores = getScores();
	const now = new Date();
	const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

	const weeklyScores = scores.filter((s) => new Date(s.timestamp) >= weekAgo);

	// Group by day
	const dailyStats: Record<
		string,
		{ games: number; totalScore: number; averageScore: number }
	> = {};

	for (let i = 0; i < 7; i++) {
		const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
		const dateStr = date.toISOString().split("T")[0];
		const dayScores = weeklyScores.filter((s) =>
			s.timestamp.startsWith(dateStr)
		);

		dailyStats[dateStr] = {
			games: dayScores.length,
			totalScore: dayScores.reduce((sum, s) => sum + s.score, 0),
			averageScore:
				dayScores.length > 0
					? Math.round(
							dayScores.reduce((sum, s) => sum + s.score, 0) /
								dayScores.length
					  )
					: 0,
		};
	}

	return dailyStats;
}
