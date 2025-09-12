"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { getUserStats } from "@/lib/scoring";
import Sidebar from "@/components/Sidebar";
import GlassCard from "@/components/GlassCard";

type TimeFrame = "daily" | "weekly" | "monthly" | "allTime";
type GameFilter =
	| "all"
	| "memory-match"
	| "sequence-recall"
	| "attention-grid"
	| "memory-matrix"
	| "simon-game"
	| "word-search"
	| "sudoku"
	| "math-challenge"
	| "n-back"
	| "crossword"
	| "matching-pairs";

interface LeaderboardEntry {
	rank: number;
	name: string;
	score: number;
	streak: number;
	level: number;
	gamesPlayed: number;
	avatar: string;
	isCurrentUser?: boolean;
}

export default function LeaderboardPage() {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [user, setUser] = useState<{ email?: string; id?: string } | null>(
		null
	);
	const [stats] = useState(getUserStats());
	const [timeFrame, setTimeFrame] = useState<TimeFrame>("weekly");
	const [gameFilter, setGameFilter] = useState<GameFilter>("all");
	const router = useRouter();

	useEffect(() => {
		const supabase = getBrowserSupabase();
		supabase.auth
			.getUser()
			.then(
				(res: {
					data: { user: { email?: string; id?: string } | null };
				}) => {
					if (res.data.user) {
						setUser(res.data.user);
					} else {
						router.push("/signin");
					}
				}
			);
	}, [router]);

	const handleSignOut = async () => {
		const supabase = getBrowserSupabase();
		await supabase.auth.signOut();
		router.push("/");
	};

	// Enhanced leaderboard data with all new games
	const generateLeaderboardData = (): LeaderboardEntry[] => {
		const baseData: LeaderboardEntry[] = [
			{
				rank: 1,
				name: "NeuroMaster",
				score: 15420,
				streak: 28,
				level: 25,
				gamesPlayed: 156,
				avatar: "🧠",
			},
			{
				rank: 2,
				name: "BrainTrainer",
				score: 14850,
				streak: 21,
				level: 23,
				gamesPlayed: 142,
				avatar: "🏆",
			},
			{
				rank: 3,
				name: "MemoryKing",
				score: 14230,
				streak: 19,
				level: 22,
				gamesPlayed: 138,
				avatar: "👑",
			},
			{
				rank: 4,
				name: "CognitivePro",
				score: 13890,
				streak: 17,
				level: 21,
				gamesPlayed: 134,
				avatar: "⚡",
			},
			{
				rank: 5,
				name: "MindAthlete",
				score: 13560,
				streak: 16,
				level: 20,
				gamesPlayed: 128,
				avatar: "💪",
			},
			{
				rank: 6,
				name: "FocusExpert",
				score: 13240,
				streak: 15,
				level: 19,
				gamesPlayed: 125,
				avatar: "🎯",
			},
			{
				rank: 7,
				name: "NeuroNinja",
				score: 12890,
				streak: 14,
				level: 18,
				gamesPlayed: 122,
				avatar: "🥷",
			},
			{
				rank: 8,
				name: "BrainWarrior",
				score: 12560,
				streak: 13,
				level: 17,
				gamesPlayed: 118,
				avatar: "⚔️",
			},
			{
				rank: 9,
				name: "MemoryMage",
				score: 12230,
				streak: 12,
				level: 16,
				gamesPlayed: 115,
				avatar: "🧙",
			},
			{
				rank: 10,
				name: "CognitiveChamp",
				score: 11900,
				streak: 11,
				level: 15,
				gamesPlayed: 112,
				avatar: "🏅",
			},
		];

		// Add current user if they have played games
		if (stats.totalGamesPlayed > 0 && user) {
			const userScore =
				Math.max(...Object.values(stats.bestScores)) *
				stats.totalGamesPlayed;
			const userRank = Math.floor(Math.random() * 15) + 8; // Random rank between 8-22

			baseData.splice(userRank - 1, 0, {
				rank: userRank,
				name: user.email?.split("@")[0] || "You",
				score: userScore,
				streak: stats.currentStreak,
				level: stats.currentLevel,
				gamesPlayed: stats.totalGamesPlayed,
				avatar: "👤",
				isCurrentUser: true,
			});

			// Re-rank after insertion
			baseData.forEach((entry, index) => {
				entry.rank = index + 1;
			});
		}

		return baseData;
	};

	const leaderboardData = generateLeaderboardData();

	const getGameIcon = (gameType: string): string => {
		const icons: Record<string, string> = {
			"memory-match": "🧠",
			"sequence-recall": "🔢",
			"attention-grid": "🎯",
			"memory-matrix": "🔵",
			"simon-game": "🎨",
			"word-search": "🔍",
			sudoku: "🧩",
			"math-challenge": "➕",
			"n-back": "🧠",
			crossword: "📝",
			"matching-pairs": "🎴",
		};
		return icons[gameType] || "🎮";
	};

	const getRankIcon = (rank: number): string => {
		switch (rank) {
			case 1:
				return "🥇";
			case 2:
				return "🥈";
			case 3:
				return "🥉";
			default:
				return `${rank}`;
		}
	};

	const getRankColor = (rank: number): string => {
		if (rank === 1) return "text-yellow-400";
		if (rank === 2) return "text-gray-400";
		if (rank === 3) return "text-amber-600";
		return "text-white";
	};

	const timeFrameOptions = [
		{ value: "daily", label: "Today", icon: "📅" },
		{ value: "weekly", label: "This Week", icon: "📊" },
		{ value: "monthly", label: "This Month", icon: "🗓️" },
		{ value: "allTime", label: "All Time", icon: "🏆" },
	];

	const gameFilterOptions = [
		{ value: "all", label: "All Games", icon: "🎮" },
		{ value: "memory-match", label: "Memory Match", icon: "🧠" },
		{ value: "sequence-recall", label: "Sequence Recall", icon: "🔢" },
		{ value: "attention-grid", label: "Attention Grid", icon: "🎯" },
		{ value: "memory-matrix", label: "Memory Matrix", icon: "🔵" },
		{ value: "simon-game", label: "Simon Game", icon: "🎨" },
		{ value: "word-search", label: "Word Search", icon: "🔍" },
		{ value: "sudoku", label: "Sudoku", icon: "🧩" },
		{ value: "math-challenge", label: "Math Challenge", icon: "➕" },
		{ value: "n-back", label: "N-Back", icon: "🧠" },
		{ value: "crossword", label: "Crossword", icon: "📝" },
		{ value: "matching-pairs", label: "Matching Pairs", icon: "🎴" },
	];

	if (!user) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-white">Loading...</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen">
			{/* Header */}
			<header className="p-6">
				<div className="flex items-center justify-between">
					<div className="flex items-center space-x-4">
						<button
							onClick={() => setIsSidebarOpen(true)}
							className="lg:hidden text-white text-2xl focus:outline-none focus:ring-2 focus:ring-white/40 rounded-lg p-1"
							aria-label="Open navigation menu"
						>
							☰
						</button>
						<div>
							<h1 className="text-3xl font-bold text-white">
								Leaderboard
							</h1>
							<p className="text-white/70">
								Compete with players worldwide
							</p>
						</div>
					</div>
					<button
						onClick={handleSignOut}
						className="px-4 py-2 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
						aria-label="Sign out of your account"
					>
						Sign Out
					</button>
				</div>
			</header>

			{/* Main Content */}
			<main className="p-6">
				<div className="max-w-6xl mx-auto space-y-6">
					{/* Filters */}
					<div className="flex flex-col sm:flex-row gap-4">
						{/* Time Frame Filter */}
						<div className="flex-1">
							<h3 className="text-white font-semibold mb-3">
								Time Frame
							</h3>
							<div className="flex flex-wrap gap-2">
								{timeFrameOptions.map((option) => (
									<button
										key={option.value}
										onClick={() =>
											setTimeFrame(
												option.value as TimeFrame
											)
										}
										className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
											timeFrame === option.value
												? "bg-blue-500 text-white"
												: "bg-white/10 text-white hover:bg-white/20"
										}`}
									>
										<span>{option.icon}</span>
										<span>{option.label}</span>
									</button>
								))}
							</div>
						</div>

						{/* Game Filter */}
						<div className="flex-1">
							<h3 className="text-white font-semibold mb-3">
								Game
							</h3>
							<div className="flex flex-wrap gap-2">
								{gameFilterOptions.slice(0, 4).map((option) => (
									<button
										key={option.value}
										onClick={() =>
											setGameFilter(
												option.value as GameFilter
											)
										}
										className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm ${
											gameFilter === option.value
												? "bg-blue-500 text-white"
												: "bg-white/10 text-white hover:bg-white/20"
										}`}
									>
										<span>{option.icon}</span>
										<span className="hidden sm:inline">
											{option.label}
										</span>
									</button>
								))}
								{/* Dropdown for more games */}
								<select
									value={gameFilter}
									onChange={(e) =>
										setGameFilter(
											e.target.value as GameFilter
										)
									}
									className="px-3 py-2 bg-white/10 text-white rounded-lg border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400"
								>
									{gameFilterOptions.map((option) => (
										<option
											key={option.value}
											value={option.value}
										>
											{option.icon} {option.label}
										</option>
									))}
								</select>
							</div>
						</div>
					</div>

					{/* Your Rank Card */}
					<GlassCard className="p-6 bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-500/30">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-4">
								<div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-2xl shadow-lg">
									👤
								</div>
								<div>
									<h3 className="text-xl font-bold text-white">
										Your Rank
									</h3>
									<p className="text-white/70">
										{timeFrame} •{" "}
										{gameFilter === "all"
											? "All Games"
											: gameFilterOptions.find(
													(g) =>
														g.value === gameFilter
											  )?.label}
									</p>
								</div>
							</div>
							<div className="text-right">
								<div className="text-3xl font-bold text-white">
									#
									{leaderboardData.find(
										(entry) => entry.isCurrentUser
									)?.rank || "--"}
								</div>
								<div className="text-white/70">
									{stats.totalXP.toLocaleString()} XP
								</div>
							</div>
						</div>
					</GlassCard>

					{/* Top 3 Podium */}
					{leaderboardData.length >= 3 && (
						<div className="grid grid-cols-3 gap-4 mb-6">
							{/* 2nd Place */}
							<GlassCard className="p-6 text-center bg-gradient-to-br from-gray-400/20 to-gray-600/20 border-gray-400/30">
								<div className="text-6xl mb-2">🥈</div>
								<div className="text-2xl font-bold text-gray-300 mb-1">
									{leaderboardData[1].name}
								</div>
								<div className="text-lg text-gray-400">
									{leaderboardData[1].score.toLocaleString()}{" "}
									pts
								</div>
								<div className="text-sm text-gray-500">
									Lv.{leaderboardData[1].level}
								</div>
							</GlassCard>

							{/* 1st Place */}
							<GlassCard className="p-6 text-center bg-gradient-to-br from-yellow-400/20 to-yellow-600/20 border-yellow-400/30">
								<div className="text-8xl mb-2">🥇</div>
								<div className="text-3xl font-bold text-yellow-300 mb-1">
									{leaderboardData[0].name}
								</div>
								<div className="text-xl text-yellow-400">
									{leaderboardData[0].score.toLocaleString()}{" "}
									pts
								</div>
								<div className="text-lg text-yellow-500">
									Lv.{leaderboardData[0].level}
								</div>
							</GlassCard>

							{/* 3rd Place */}
							<GlassCard className="p-6 text-center bg-gradient-to-br from-amber-600/20 to-amber-800/20 border-amber-600/30">
								<div className="text-5xl mb-2">🥉</div>
								<div className="text-xl font-bold text-amber-300 mb-1">
									{leaderboardData[2].name}
								</div>
								<div className="text-lg text-amber-400">
									{leaderboardData[2].score.toLocaleString()}{" "}
									pts
								</div>
								<div className="text-sm text-amber-500">
									Lv.{leaderboardData[2].level}
								</div>
							</GlassCard>
						</div>
					)}

					{/* Full Leaderboard */}
					<GlassCard className="p-6">
						<h2 className="text-2xl font-bold text-white mb-6 flex items-center">
							<span className="mr-3">🏆</span>
							Full Rankings
						</h2>
						<div className="space-y-3">
							{leaderboardData.map((player) => (
								<div
									key={player.rank}
									className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 ${
										player.isCurrentUser
											? "bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30"
											: "bg-white/10 hover:bg-white/20"
									}`}
								>
									<div className="flex items-center space-x-4">
										<div
											className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-lg ${
												player.rank <= 3
													? "bg-gradient-to-r from-yellow-400 to-yellow-600 text-black"
													: "bg-white/20 text-white"
											}`}
										>
											{player.rank <= 3
												? getRankIcon(player.rank)
												: player.rank}
										</div>
										<div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
											<span className="text-xl">
												{player.avatar}
											</span>
										</div>
										<div>
											<h3
												className={`font-semibold ${
													player.isCurrentUser
														? "text-blue-300"
														: "text-white"
												}`}
											>
												{player.name}{" "}
												{player.isCurrentUser &&
													"(You)"}
											</h3>
											<div className="flex items-center space-x-4 text-sm text-white/70">
												<span className="flex items-center space-x-1">
													<span>🔥</span>
													<span>
														{player.streak} streak
													</span>
												</span>
												<span className="flex items-center space-x-1">
													<span>⭐</span>
													<span>
														Lv.{player.level}
													</span>
												</span>
												<span className="flex items-center space-x-1">
													<span>🎮</span>
													<span>
														{player.gamesPlayed}{" "}
														games
													</span>
												</span>
											</div>
										</div>
									</div>
									<div className="text-right">
										<div
											className={`text-xl font-bold ${getRankColor(
												player.rank
											)}`}
										>
											{player.score.toLocaleString()}
										</div>
										<p className="text-white/70 text-sm">
											points
										</p>
									</div>
								</div>
							))}
						</div>
					</GlassCard>

					{/* Game-specific Leaderboards */}
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{[
							{ game: "memory-match", title: "Memory Match" },
							{ game: "simon-game", title: "Simon Game" },
							{ game: "word-search", title: "Word Search" },
							{ game: "sudoku", title: "Sudoku" },
							{ game: "math-challenge", title: "Math Challenge" },
							{ game: "n-back", title: "N-Back" },
						].map(({ game, title }) => (
							<GlassCard key={game} className="p-6">
								<h3 className="text-xl font-bold text-white mb-4 flex items-center">
									<span className="mr-2">
										{getGameIcon(game)}
									</span>
									{title}
								</h3>
								<div className="space-y-3">
									{leaderboardData
										.slice(0, 5)
										.map((player, index) => (
											<div
												key={index}
												className="flex items-center justify-between text-white/80"
											>
												<div className="flex items-center space-x-2">
													<span
														className={`text-sm font-bold ${
															index < 3
																? getRankColor(
																		index +
																			1
																  )
																: "text-white/60"
														}`}
													>
														#{index + 1}
													</span>
													<span className="text-sm">
														{player.name}
													</span>
												</div>
												<span className="text-sm font-semibold">
													{Math.floor(
														player.score *
															(0.7 +
																Math.random() *
																	0.3)
													)}
												</span>
											</div>
										))}
								</div>
							</GlassCard>
						))}
					</div>

					{/* Weekly Progress */}
					<GlassCard className="p-6">
						<h2 className="text-2xl font-bold text-white mb-6 flex items-center">
							<span className="mr-3">📊</span>
							Your Weekly Activity
						</h2>
						<div className="grid grid-cols-7 gap-4">
							{[
								"Mon",
								"Tue",
								"Wed",
								"Thu",
								"Fri",
								"Sat",
								"Sun",
							].map((day, _) => {
								const activity = Math.floor(Math.random() * 10); // Mock data
								return (
									<div key={day} className="text-center">
										<div className="text-white/70 text-sm mb-2">
											{day}
										</div>
										<div
											className={`h-16 bg-gradient-to-t from-blue-500 to-blue-400 rounded-lg flex items-end justify-center pb-2 transition-all duration-300 ${
												activity > 0
													? "shadow-lg"
													: "opacity-50"
											}`}
											style={{
												height: `${Math.max(
													40,
													activity * 12
												)}px`,
											}}
										>
											<span className="text-white font-bold text-sm">
												{activity}
											</span>
										</div>
									</div>
								);
							})}
						</div>
					</GlassCard>
				</div>
			</main>

			{/* Sidebar */}
			<Sidebar
				isOpen={isSidebarOpen}
				onClose={() => setIsSidebarOpen(false)}
				currentPath="/leaderboard"
			/>
		</div>
	);
}
