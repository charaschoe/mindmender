// Local storage based scoring system with optional Supabase sync
export interface GameScore {
	gameType: "memory-match" | "sequence-recall" | "attention-grid";
	score: number;
	level?: number;
	moves?: number;
	accuracy?: number;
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
}

const STORAGE_KEYS = {
	SCORES: "mindmender_scores",
	STATS: "mindmender_stats",
	ACHIEVEMENTS: "mindmender_achievements",
};

export function saveScore(score: GameScore): void {
	try {
		const existingScores = getScores();
		const newScores = [...existingScores, score];
		localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(newScores));

		// Update user stats
		updateUserStats(score);
	} catch (error) {
		console.error("Failed to save score:", error);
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

	// Update last played
	stats.lastPlayed = score.timestamp;

	// Check for achievements
	checkAchievements(stats);

	localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
}

function checkAchievements(stats: UserStats): void {
	const achievements = getAchievements();
	const newAchievements: string[] = [];

	// First game
	if (stats.totalGamesPlayed === 1 && !achievements.includes("first-game")) {
		newAchievements.push("first-game");
	}

	// 7 day streak
	if (stats.currentStreak >= 7 && !achievements.includes("week-streak")) {
		newAchievements.push("week-streak");
	}

	// 30 day streak
	if (stats.currentStreak >= 30 && !achievements.includes("month-streak")) {
		newAchievements.push("month-streak");
	}

	// 100 games played
	if (stats.totalGamesPlayed >= 100 && !achievements.includes("centurion")) {
		newAchievements.push("centurion");
	}

	// Perfect memory match (0 moves)
	if (
		stats.bestScores["memory-match"] &&
		!achievements.includes("perfect-memory")
	) {
		// This would need to be tracked differently, but for now we'll use a high score threshold
		if (stats.bestScores["memory-match"] <= 16) {
			// Perfect game would be 8 pairs = 16 moves minimum
			newAchievements.push("perfect-memory");
		}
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
			id: "perfect-memory",
			title: "Memory Master",
			description: "Complete Memory Match with perfect score",
			icon: "🧠",
			unlocked: achievements.includes("perfect-memory"),
		},
	];
}
