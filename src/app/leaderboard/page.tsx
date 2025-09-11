"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { getUserStats } from "@/lib/scoring";
import Sidebar from "@/components/Sidebar";
import GlassCard from "@/components/GlassCard";

export default function LeaderboardPage() {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [user, setUser] = useState<{ email?: string } | null>(null);
	const [stats] = useState(getUserStats());
	const router = useRouter();

	useEffect(() => {
		const supabase = getBrowserSupabase();
		supabase.auth
			.getUser()
			.then((res: { data: { user: { email?: string } | null } }) => {
				if (res.data.user) {
					setUser(res.data.user);
				} else {
					router.push("/signin");
				}
			});
	}, [router]);

	const handleSignOut = async () => {
		const supabase = getBrowserSupabase();
		await supabase.auth.signOut();
		router.push("/");
	};

	// Mock leaderboard data - in a real app, this would come from Supabase
	const leaderboardData = [
		{ rank: 1, name: "Alice Johnson", score: 1250, streak: 15 },
		{ rank: 2, name: "Bob Smith", score: 1180, streak: 12 },
		{ rank: 3, name: "Carol Davis", score: 1100, streak: 10 },
		{ rank: 4, name: "David Wilson", score: 1050, streak: 8 },
		{ rank: 5, name: "Eva Brown", score: 980, streak: 7 },
		{ rank: 6, name: "Frank Miller", score: 920, streak: 6 },
		{ rank: 7, name: "Grace Lee", score: 880, streak: 5 },
		{ rank: 8, name: "Henry Taylor", score: 840, streak: 4 },
		{ rank: 9, name: "Ivy Chen", score: 800, streak: 3 },
		{ rank: 10, name: "Jack Anderson", score: 760, streak: 2 },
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
								See how you rank against other players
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
				<div className="max-w-4xl mx-auto">
					{/* Your Stats */}
					<GlassCard className="mb-8 p-6">
						<h2 className="text-2xl font-bold text-white mb-4">
							Your Performance
						</h2>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
							<div className="text-center">
								<div className="text-3xl font-bold text-white">
									#{stats.totalGamesPlayed > 0 ? "15" : "—"}
								</div>
								<p className="text-white/70">Your Rank</p>
							</div>
							<div className="text-center">
								<div className="text-3xl font-bold text-white">
									{Math.max(
										...Object.values(stats.bestScores)
									)}
								</div>
								<p className="text-white/70">Best Score</p>
							</div>
							<div className="text-center">
								<div className="text-3xl font-bold text-white">
									{stats.longestStreak}
								</div>
								<p className="text-white/70">Longest Streak</p>
							</div>
						</div>
					</GlassCard>

					{/* Leaderboard */}
					<GlassCard className="p-6">
						<h2 className="text-2xl font-bold text-white mb-6">
							Top Players
						</h2>
						<div className="space-y-3">
							{leaderboardData.map((player) => (
								<div
									key={player.rank}
									className="flex items-center justify-between p-4 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
								>
									<div className="flex items-center space-x-4">
										<div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/20 text-white font-bold">
											{player.rank}
										</div>
										<div>
											<h3 className="text-white font-semibold">
												{player.name}
											</h3>
											<p className="text-white/70 text-sm">
												{player.streak} day streak
											</p>
										</div>
									</div>
									<div className="text-right">
										<div className="text-white font-bold text-lg">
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
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
						<GlassCard className="p-6">
							<h3 className="text-xl font-bold text-white mb-4">
								Memory Match
							</h3>
							<div className="space-y-2">
								{leaderboardData
									.slice(0, 5)
									.map((player, index) => (
										<div
											key={index}
											className="flex justify-between text-white/80"
										>
											<span>{player.name}</span>
											<span>
												{Math.floor(player.score * 0.8)}
											</span>
										</div>
									))}
							</div>
						</GlassCard>

						<GlassCard className="p-6">
							<h3 className="text-xl font-bold text-white mb-4">
								Sequence Recall
							</h3>
							<div className="space-y-2">
								{leaderboardData
									.slice(0, 5)
									.map((player, index) => (
										<div
											key={index}
											className="flex justify-between text-white/80"
										>
											<span>{player.name}</span>
											<span>
												{Math.floor(player.score * 0.9)}
											</span>
										</div>
									))}
							</div>
						</GlassCard>

						<GlassCard className="p-6">
							<h3 className="text-xl font-bold text-white mb-4">
								Attention Grid
							</h3>
							<div className="space-y-2">
								{leaderboardData
									.slice(0, 5)
									.map((player, index) => (
										<div
											key={index}
											className="flex justify-between text-white/80"
										>
											<span>{player.name}</span>
											<span>
												{Math.floor(player.score * 0.7)}
											</span>
										</div>
									))}
							</div>
						</GlassCard>
					</div>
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

