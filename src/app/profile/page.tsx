"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { getUserStats, getAchievementData } from "@/lib/scoring";
import Sidebar from "@/components/Sidebar";
import GlassCard from "@/components/GlassCard";
import AchievementBadge from "@/components/AchievementBadge";

export default function ProfilePage() {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [user, setUser] = useState<{ email?: string } | null>(null);
	const [stats] = useState(getUserStats());
	const [achievements] = useState(getAchievementData());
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

	const unlockedAchievements = achievements.filter((a) => a.unlocked);
	const totalAchievements = achievements.length;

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
								Profile
							</h1>
							<p className="text-white/70">
								Your personal MindMender journey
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
				<div className="max-w-6xl mx-auto">
					<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
						{/* Profile Info */}
						<div className="lg:col-span-1">
							<GlassCard className="p-6 text-center">
								<div className="w-24 h-24 bg-white/20 rounded-full mx-auto mb-4 flex items-center justify-center">
									<span className="text-4xl">👤</span>
								</div>
								<h2 className="text-2xl font-bold text-white mb-2">
									{user.email?.split("@")[0]}
								</h2>
								<p className="text-white/70 mb-4">
									{user.email}
								</p>
								<div className="text-center">
									<div className="text-3xl font-bold text-white mb-1">
										{stats.currentStreak}
									</div>
									<p className="text-white/70 text-sm">
										Day Streak
									</p>
								</div>
							</GlassCard>

							{/* Quick Stats */}
							<GlassCard className="p-6 mt-6">
								<h3 className="text-xl font-bold text-white mb-4">
									Quick Stats
								</h3>
								<div className="space-y-3">
									<div className="flex justify-between text-white/70">
										<span>Games Played</span>
										<span className="text-white font-semibold">
											{stats.totalGamesPlayed}
										</span>
									</div>
									<div className="flex justify-between text-white/70">
										<span>Longest Streak</span>
										<span className="text-white font-semibold">
											{stats.longestStreak} days
										</span>
									</div>
									<div className="flex justify-between text-white/70">
										<span>Achievements</span>
										<span className="text-white font-semibold">
											{unlockedAchievements.length}/
											{totalAchievements}
										</span>
									</div>
									<div className="flex justify-between text-white/70">
										<span>Best Score</span>
										<span className="text-white font-semibold">
											{Math.max(
												...Object.values(
													stats.bestScores
												)
											)}
										</span>
									</div>
								</div>
							</GlassCard>
						</div>

						{/* Main Content */}
						<div className="lg:col-span-2 space-y-6">
							{/* Game Performance */}
							<GlassCard className="p-6">
								<h3 className="text-2xl font-bold text-white mb-6">
									Game Performance
								</h3>
								<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
									<div className="text-center">
										<div className="text-2xl mb-2">🧠</div>
										<h4 className="text-white font-semibold mb-2">
											Memory Match
										</h4>
										<div className="text-3xl font-bold text-white mb-1">
											{stats.bestScores["memory-match"] ||
												0}
										</div>
										<p className="text-white/70 text-sm">
											Best Score
										</p>
									</div>
									<div className="text-center">
										<div className="text-2xl mb-2">🔢</div>
										<h4 className="text-white font-semibold mb-2">
											Sequence Recall
										</h4>
										<div className="text-3xl font-bold text-white mb-1">
											{stats.bestScores[
												"sequence-recall"
											] || 0}
										</div>
										<p className="text-white/70 text-sm">
											Best Score
										</p>
									</div>
									<div className="text-center">
										<div className="text-2xl mb-2">🎯</div>
										<h4 className="text-white font-semibold mb-2">
											Attention Grid
										</h4>
										<div className="text-3xl font-bold text-white mb-1">
											{stats.bestScores[
												"attention-grid"
											] || 0}
										</div>
										<p className="text-white/70 text-sm">
											Best Score
										</p>
									</div>
								</div>
							</GlassCard>

							{/* Achievements */}
							<GlassCard className="p-6">
								<h3 className="text-2xl font-bold text-white mb-6">
									Achievements ({unlockedAchievements.length}/
									{totalAchievements})
								</h3>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{achievements.map((achievement) => (
										<AchievementBadge
											key={achievement.id}
											title={achievement.title}
											description={
												achievement.description
											}
											icon={achievement.icon}
											unlocked={achievement.unlocked}
											progress={achievement.progress}
											maxProgress={
												achievement.maxProgress
											}
										/>
									))}
								</div>
							</GlassCard>

							{/* Recent Activity */}
							<GlassCard className="p-6">
								<h3 className="text-2xl font-bold text-white mb-6">
									Recent Activity
								</h3>
								<div className="space-y-4">
									{stats.totalGamesPlayed > 0 ? (
										<>
											<div className="flex items-center justify-between p-4 bg-white/10 rounded-xl">
												<div className="flex items-center space-x-3">
													<div className="text-2xl">
														🎯
													</div>
													<div>
														<p className="text-white font-semibold">
															Attention Grid
														</p>
														<p className="text-white/70 text-sm">
															Today
														</p>
													</div>
												</div>
												<div className="text-right">
													<p className="text-white font-bold">
														Score:{" "}
														{stats.bestScores[
															"attention-grid"
														] || 0}
													</p>
													<p className="text-white/70 text-sm">
														New best!
													</p>
												</div>
											</div>
											<div className="flex items-center justify-between p-4 bg-white/10 rounded-xl">
												<div className="flex items-center space-x-3">
													<div className="text-2xl">
														🧠
													</div>
													<div>
														<p className="text-white font-semibold">
															Memory Match
														</p>
														<p className="text-white/70 text-sm">
															Yesterday
														</p>
													</div>
												</div>
												<div className="text-right">
													<p className="text-white font-bold">
														Score:{" "}
														{stats.bestScores[
															"memory-match"
														] || 0}
													</p>
													<p className="text-white/70 text-sm">
														Great job!
													</p>
												</div>
											</div>
										</>
									) : (
										<div className="text-center py-8">
											<div className="text-4xl mb-4">
												🎮
											</div>
											<p className="text-white/70">
												No games played yet. Start your
												first game to see your activity
												here!
											</p>
										</div>
									)}
								</div>
							</GlassCard>

							{/* Goals */}
							<GlassCard className="p-6">
								<h3 className="text-2xl font-bold text-white mb-6">
									Your Goals
								</h3>
								<div className="space-y-4">
									<div className="flex items-center justify-between p-4 bg-white/10 rounded-xl">
										<div>
											<p className="text-white font-semibold">
												7-Day Streak
											</p>
											<p className="text-white/70 text-sm">
												Play for 7 consecutive days
											</p>
										</div>
										<div className="text-right">
											<div className="text-white font-bold">
												{stats.currentStreak}/7
											</div>
											<div className="w-20 bg-white/20 rounded-full h-2 mt-1">
												<div
													className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full"
													style={{
														width: `${
															(stats.currentStreak /
																7) *
															100
														}%`,
													}}
												/>
											</div>
										</div>
									</div>
									<div className="flex items-center justify-between p-4 bg-white/10 rounded-xl">
										<div>
											<p className="text-white font-semibold">
												Score Master
											</p>
											<p className="text-white/70 text-sm">
												Reach 1000 points in any game
											</p>
										</div>
										<div className="text-right">
											<div className="text-white font-bold">
												{Math.max(
													...Object.values(
														stats.bestScores
													)
												)}
												/1000
											</div>
											<div className="w-20 bg-white/20 rounded-full h-2 mt-1">
												<div
													className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full"
													style={{
														width: `${Math.min(
															(Math.max(
																...Object.values(
																	stats.bestScores
																)
															) /
																1000) *
																100,
															100
														)}%`,
													}}
												/>
											</div>
										</div>
									</div>
								</div>
							</GlassCard>
						</div>
					</div>
				</div>
			</main>

			{/* Sidebar */}
			<Sidebar
				isOpen={isSidebarOpen}
				onClose={() => setIsSidebarOpen(false)}
				currentPath="/profile"
			/>
		</div>
	);
}
