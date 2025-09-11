"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { getUserStats, getAchievementData } from "@/lib/scoring";
import {
	trackComponentLoad,
	trackPageNavigation,
	monitorTimeToInteractive,
} from "@/lib/performance";
import Sidebar from "@/components/Sidebar";
import GlassCard from "@/components/GlassCard";
import GameCard from "@/components/GameCard";
import AchievementBadge from "@/components/AchievementBadge";

export default function DashboardPage() {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [user, setUser] = useState<{ email?: string } | null>(null);
	const [stats] = useState(getUserStats());
	const [achievements] = useState(getAchievementData());
	const router = useRouter();

	useEffect(() => {
		// Track page navigation performance
		const endNavigation = trackPageNavigation("dashboard");

		// Monitor Time to Interactive
		const cleanupTTI = monitorTimeToInteractive();

		// Track component load
		const endComponentLoad = trackComponentLoad("DashboardPage");

		const supabase = getBrowserSupabase();
		supabase.auth
			.getUser()
			.then((res: { data: { user: { email?: string } | null } }) => {
				if (res.data.user) {
					setUser(res.data.user);
					endComponentLoad?.();
					endNavigation?.();
				} else {
					router.push("/signin");
				}
			});

		return () => {
			cleanupTTI?.();
		};
	}, [router]);

	const games = [
		{
			title: "Memory Match",
			description: "Flip and match pairs to improve visual memory",
			icon: "🧠",
			href: "/games/memory-match",
			status: "new" as const,
			bestScore: stats.bestScores["memory-match"],
		},
		{
			title: "Sequence Recall",
			description: "Remember growing sequences to boost working memory",
			icon: "🔢",
			href: "/games/sequence-recall",
			status: "new" as const,
			bestScore: stats.bestScores["sequence-recall"],
		},
		{
			title: "Attention Grid",
			description: "Spot the odd one out to enhance focus",
			icon: "🎯",
			href: "/games/attention-grid",
			status: "new" as const,
			bestScore: stats.bestScores["attention-grid"],
		},
	];

	const handleSignOut = async () => {
		const supabase = getBrowserSupabase();
		await supabase.auth.signOut();
		router.push("/");
	};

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
								Welcome back, {user.email?.split("@")[0]}!
							</h1>
							<p className="text-white/70">
								Ready for today&apos;s brain training?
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

				{/* Streak Progress */}
				<GlassCard className="mt-6 p-4">
					<div className="flex items-center justify-between">
						<div>
							<h3 className="text-white font-semibold">
								Current Streak
							</h3>
							<p className="text-white/70 text-sm">
								{stats.currentStreak} days
							</p>
						</div>
						<div className="text-right">
							<div className="text-2xl">🔥</div>
							<p className="text-white/70 text-sm">Keep it up!</p>
						</div>
					</div>
					<div className="mt-3 w-full bg-white/20 rounded-full h-2">
						<div
							className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-500"
							style={{
								width: `${Math.min(
									(stats.currentStreak / 7) * 100,
									100
								)}%`,
							}}
						/>
					</div>
				</GlassCard>
			</header>

			{/* Main Content */}
			<main className="p-6">
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Games Section */}
					<div className="lg:col-span-2">
						<h2 className="text-2xl font-bold text-white mb-6">
							Today&apos;s Games
						</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							{games.map((game) => (
								<GameCard
									key={game.title}
									title={game.title}
									description={game.description}
									icon={game.icon}
									href={game.href}
									status={game.status}
									bestScore={game.bestScore}
								/>
							))}
						</div>
					</div>

					{/* Achievements Section */}
					<div>
						<h2 className="text-2xl font-bold text-white mb-6">
							Achievements
						</h2>
						<div className="space-y-4">
							{achievements.map((achievement) => (
								<AchievementBadge
									key={achievement.id}
									title={achievement.title}
									description={achievement.description}
									icon={achievement.icon}
									unlocked={achievement.unlocked}
									progress={achievement.progress}
									maxProgress={achievement.maxProgress}
								/>
							))}
						</div>

						{/* Stats Summary */}
						<GlassCard className="mt-6 p-4">
							<h3 className="text-white font-semibold mb-4">
								Your Progress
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
										{
											achievements.filter(
												(a) => a.unlocked
											).length
										}
										/{achievements.length}
									</span>
								</div>
							</div>
						</GlassCard>
					</div>
				</div>
			</main>

			{/* Sidebar */}
			<Sidebar
				isOpen={isSidebarOpen}
				onClose={() => setIsSidebarOpen(false)}
				currentPath="/dashboard"
			/>
		</div>
	);
}
