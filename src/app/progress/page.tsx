"use client";
import { useEffect, useState } from "react";
import GlassCard from "@/components/GlassCard";
import {
	getDetailedStats,
	getWeeklyProgress,
	getAchievementData,
} from "@/lib/scoring";

export const dynamic = "force-dynamic";

interface GameStats {
	totalGames: number;
	averageScore: number;
	bestScore: number;
	totalTime: number;
	averageTime: number;
	recentScores: number[];
	scoreImprovement: number;
	timeImprovement: number;
}

interface DayStats {
	games: number;
	totalScore: number;
	averageScore: number;
}

interface OverallStats {
	totalGamesPlayed: number;
	currentStreak: number;
	longestStreak: number;
}

interface GameStatsMap {
	[gameType: string]: GameStats;
}

interface RecentActivity {
	gameType: string;
	score: number;
	timestamp: string;
	timeElapsed?: number;
}

interface DetailedStats {
	overall: OverallStats;
	games: GameStatsMap;
	recentActivity: RecentActivity[];
}

interface Achievement {
	id: string;
	title: string;
	description: string;
	icon: string;
	unlocked: boolean;
	unlockedAt?: string;
	rarity?: "common" | "rare" | "epic" | "legendary";
	progress?: number;
	maxProgress?: number;
}

export default function ProgressPage() {
	const [stats, setStats] = useState<DetailedStats | null>(null);
	const [weeklyProgress, setWeeklyProgress] = useState<
		Record<string, DayStats>
	>({});
	const [achievements, setAchievements] = useState<Achievement[]>([]);

	useEffect(() => {
		const detailedStats = getDetailedStats();
		const weeklyStats = getWeeklyProgress();
		const achievementData = getAchievementData();

		setStats(detailedStats);
		setWeeklyProgress(weeklyStats);
		setAchievements(achievementData);
	}, []);

	if (!stats) {
		return (
			<div className="min-h-screen p-6">
				<GlassCard className="max-w-4xl mx-auto p-6">
					<div className="text-center text-white">
						Loading progress data...
					</div>
				</GlassCard>
			</div>
		);
	}

	const formatGameName = (gameType: string) => {
		return gameType
			.split("-")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const formatTime = (seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	const formatDate = (dateStr: string) => {
		return new Date(dateStr).toLocaleDateString();
	};

	return (
		<div className="min-h-screen p-6">
			<div className="max-w-7xl mx-auto space-y-6">
				{/* Overall Stats */}
				<GlassCard className="p-6">
					<h1 className="text-3xl font-bold text-white mb-4">
						Your Progress
					</h1>
					<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
						<div className="text-center">
							<div className="text-3xl font-bold text-blue-400">
								{stats.overall.totalGamesPlayed}
							</div>
							<div className="text-white/70">Total Games</div>
						</div>
						<div className="text-center">
							<div className="text-3xl font-bold text-green-400">
								{stats.overall.currentStreak}
							</div>
							<div className="text-white/70">Current Streak</div>
						</div>
						<div className="text-center">
							<div className="text-3xl font-bold text-purple-400">
								{stats.overall.longestStreak}
							</div>
							<div className="text-white/70">Longest Streak</div>
						</div>
						<div className="text-center">
							<div className="text-3xl font-bold text-yellow-400">
								{Object.keys(stats.games).length}
							</div>
							<div className="text-white/70">Games Played</div>
						</div>
					</div>
				</GlassCard>

				{/* Game-specific Stats */}
				<GlassCard className="p-6">
					<h2 className="text-2xl font-bold text-white mb-4">
						Game Performance
					</h2>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{Object.entries(stats.games).map(
							([gameType, gameStats]) => (
								<div
									key={gameType}
									className="bg-white/10 rounded-lg p-4"
								>
									<h3 className="text-lg font-semibold text-white mb-3">
										{formatGameName(gameType)}
									</h3>
									<div className="space-y-2 text-sm">
										<div className="flex justify-between">
											<span className="text-white/70">
												Games Played:
											</span>
											<span className="text-white font-semibold">
												{gameStats.totalGames}
											</span>
										</div>
										<div className="flex justify-between">
											<span className="text-white/70">
												Best Score:
											</span>
											<span className="text-white font-semibold">
												{gameStats.bestScore}
											</span>
										</div>
										<div className="flex justify-between">
											<span className="text-white/70">
												Average Score:
											</span>
											<span className="text-white font-semibold">
												{gameStats.averageScore}
											</span>
										</div>
										{gameStats.averageTime > 0 && (
											<div className="flex justify-between">
												<span className="text-white/70">
													Average Time:
												</span>
												<span className="text-white font-semibold">
													{formatTime(
														gameStats.averageTime
													)}
												</span>
											</div>
										)}
										{gameStats.scoreImprovement !== 0 && (
											<div className="flex justify-between">
												<span className="text-white/70">
													Score Improvement:
												</span>
												<span
													className={`font-semibold ${
														gameStats.scoreImprovement >
														0
															? "text-green-400"
															: "text-red-400"
													}`}
												>
													{gameStats.scoreImprovement >
													0
														? "+"
														: ""}
													{gameStats.scoreImprovement}
													%
												</span>
											</div>
										)}
										{gameStats.timeImprovement !== 0 && (
											<div className="flex justify-between">
												<span className="text-white/70">
													Time Improvement:
												</span>
												<span
													className={`font-semibold ${
														gameStats.timeImprovement >
														0
															? "text-green-400"
															: "text-red-400"
													}`}
												>
													{gameStats.timeImprovement >
													0
														? "+"
														: ""}
													{gameStats.timeImprovement}%
												</span>
											</div>
										)}
									</div>

									{/* Recent Scores Chart */}
									{gameStats.recentScores.length > 0 && (
										<div className="mt-3">
											<div className="text-white/70 text-xs mb-1">
												Recent Scores:
											</div>
											<div className="flex gap-1">
												{gameStats.recentScores
													.slice(0, 5)
													.map((score, index) => (
														<div
															key={index}
															className="bg-blue-500 rounded text-xs px-1 text-center text-white"
															style={{
																height: `${Math.max(
																	20,
																	score / 10
																)}px`,
															}}
															title={`Score: ${score}`}
														>
															{score}
														</div>
													))}
											</div>
										</div>
									)}
								</div>
							)
						)}
					</div>
				</GlassCard>

				{/* Weekly Progress */}
				<GlassCard className="p-6">
					<h2 className="text-2xl font-bold text-white mb-4">
						Weekly Activity
					</h2>
					<div className="grid grid-cols-7 gap-4">
						{Object.entries(weeklyProgress)
							.sort(([a], [b]) => a.localeCompare(b))
							.map(([date, dayStats]: [string, DayStats]) => (
								<div key={date} className="text-center">
									<div className="text-white/70 text-sm mb-2">
										{new Date(date).toLocaleDateString(
											"en-US",
											{ weekday: "short" }
										)}
									</div>
									<div className="bg-blue-500/20 rounded-lg p-2">
										<div className="text-lg font-bold text-white">
											{dayStats.games}
										</div>
										<div className="text-xs text-white/60">
											games
										</div>
										{dayStats.averageScore > 0 && (
											<div className="text-xs text-white/70 mt-1">
												{dayStats.averageScore} avg
											</div>
										)}
									</div>
								</div>
							))}
					</div>
				</GlassCard>

				{/* Recent Activity */}
				<GlassCard className="p-6">
					<h2 className="text-2xl font-bold text-white mb-4">
						Recent Activity
					</h2>
					<div className="space-y-3 max-h-96 overflow-y-auto">
						{stats.recentActivity.map(
							(
								score: {
									gameType: string;
									score: number;
									timestamp: string;
									timeElapsed?: number;
								},
								index: number
							) => (
								<div
									key={index}
									className="flex justify-between items-center bg-white/10 rounded-lg p-3"
								>
									<div className="flex items-center gap-3">
										<div className="text-white font-semibold">
											{formatGameName(score.gameType)}
										</div>
										<div className="text-white/60 text-sm">
											{formatDate(score.timestamp)}
										</div>
									</div>
									<div className="text-right">
										<div className="text-white font-bold">
											{score.score} points
										</div>
										{score.timeElapsed && (
											<div className="text-white/60 text-sm">
												{formatTime(score.timeElapsed)}
											</div>
										)}
									</div>
								</div>
							)
						)}
					</div>
				</GlassCard>

				{/* Achievements */}
				<GlassCard className="p-6">
					<h2 className="text-2xl font-bold text-white mb-4">
						Achievements
					</h2>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{achievements.map((achievement) => {
							const progressPercentage = Math.min(
								100,
								Math.max(
									0,
									((achievement.progress ?? 0) /
										(achievement.maxProgress ?? 1)) *
										100
								)
							);
							return (
								<div
									key={achievement.id}
									className={`p-4 rounded-lg border-2 transition-all ${
										achievement.unlocked
											? "border-green-400 bg-green-400/20"
											: "border-white/20 bg-white/10"
									}`}
								>
									<div className="flex items-center gap-3 mb-2">
										<div className="text-2xl">
											{achievement.icon}
										</div>
										<div>
											<div
												className={`font-semibold ${
													achievement.unlocked
														? "text-white"
														: "text-white/50"
												}`}
											>
												{achievement.title}
											</div>
											<div
												className={`text-sm ${
													achievement.unlocked
														? "text-white/70"
														: "text-white/40"
												}`}
											>
												{achievement.description}
											</div>
										</div>
									</div>
									{achievement.progress !== undefined && (
										<div className="mt-2">
											<div className="flex justify-between text-xs text-white/60 mb-1">
												<span>Progress</span>
												<span>
													{achievement.progress}/
													{achievement.maxProgress}
												</span>
											</div>
											<div className="w-full bg-white/20 rounded-full h-2">
												<div
													className="bg-blue-400 h-2 rounded-full transition-all"
													style={{
														width: `${progressPercentage}%`,
													}}
												/>
											</div>
										</div>
									)}
								</div>
							);
						})}
					</div>
				</GlassCard>
			</div>
		</div>
	);
}
