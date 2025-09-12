"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
	getUserStats,
	getAchievementData,
	getLevelProgress,
} from "@/lib/scoring";
import Sidebar from "@/components/Sidebar";
import GlassCard from "@/components/GlassCard";
import AchievementBadge from "@/components/AchievementBadge";
import AvatarSelector from "@/components/AvatarSelector";
import LevelProgress from "@/components/LevelProgress";

interface UserProfile {
	avatar: string;
	displayName: string;
	bio: string;
}

const STORAGE_KEY = "mindmender_profile"; // fallback for migration

export default function ProfilePage() {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [user, setUser] = useState<{ email?: string; id?: string } | null>(
		null
	);
	const [stats] = useState(getUserStats());
	const [achievements] = useState(getAchievementData());
	const [profile, setProfile] = useState<UserProfile>({
		avatar: "👤",
		displayName: "",
		bio: "",
	});
	const [isEditing, setIsEditing] = useState(false);
	const [editForm, setEditForm] = useState<UserProfile>({
		avatar: "👤",
		displayName: "",
		bio: "",
	});
	const router = useRouter();

	const loadProfile = useCallback(
		async (userId: string | undefined) => {
			if (!userId) return;
			try {
				const supabase = getBrowserSupabase();
				if (!supabase) return;

				// Try to load from Supabase first
				const { data: profileData, error } = await supabase
					.from("profiles")
					.select("avatar, display_name, bio")
					.eq("id", userId)
					.single();

				if (!error && profileData) {
					const savedProfile = {
						avatar: profileData.avatar || "👤",
						displayName: profileData.display_name || "",
						bio: profileData.bio || "",
					};
					setProfile(savedProfile);
					setEditForm(savedProfile);
				} else {
					// Fallback to localStorage for migration
					const stored = localStorage.getItem(
						`${STORAGE_KEY}_${userId}`
					);
					if (stored) {
						const savedProfile = JSON.parse(stored);
						setProfile(savedProfile);
						setEditForm(savedProfile);

						// Migrate to Supabase
						await migrateProfileToSupabase(userId, savedProfile);
					} else {
						// Set default display name from email
						const defaultName =
							user?.email?.split("@")[0] || "Player";
						const defaultProfile = {
							...profile,
							displayName: defaultName,
						};
						setProfile(defaultProfile);
						setEditForm(defaultProfile);
					}
				}
			} catch (error) {
				console.error("Failed to load profile:", error);
				// Fallback to localStorage if Supabase fails
				try {
					const stored = localStorage.getItem(
						`${STORAGE_KEY}_${userId}`
					);
					if (stored) {
						const savedProfile = JSON.parse(stored);
						setProfile(savedProfile);
						setEditForm(savedProfile);
					}
				} catch (fallbackError) {
					console.error("Fallback also failed:", fallbackError);
				}
			}
		},
		[user?.email, profile]
	);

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
						loadProfile(res.data.user.id);
					} else {
						router.push("/signin");
					}
				}
			);
	}, [router, loadProfile]);

	const migrateProfileToSupabase = async (
		userId: string,
		profileData: UserProfile
	) => {
		try {
			const supabase = getBrowserSupabase();
			if (!supabase) return;

			const { error } = await supabase.from("profiles").upsert({
				id: userId,
				avatar: profileData.avatar,
				display_name: profileData.displayName,
				bio: profileData.bio,
				updated_at: new Date().toISOString(),
			});

			if (!error) {
				// Migration successful, remove from localStorage
				localStorage.removeItem(`${STORAGE_KEY}_${userId}`);
			}
		} catch (error) {
			console.error("Failed to migrate profile to Supabase:", error);
		}
	};

	const saveProfile = async () => {
		if (!user?.id) return;
		try {
			const supabase = getBrowserSupabase();
			if (!supabase) return;

			// Save to Supabase
			const { error } = await supabase.from("profiles").upsert({
				id: user.id,
				avatar: editForm.avatar,
				display_name: editForm.displayName,
				bio: editForm.bio,
				updated_at: new Date().toISOString(),
			});

			if (error) throw error;

			setProfile(editForm);
			setIsEditing(false);
		} catch (error) {
			console.error("Failed to save profile to Supabase:", error);
			// Fallback to localStorage
			try {
				localStorage.setItem(
					`${STORAGE_KEY}_${user.id}`,
					JSON.stringify(editForm)
				);
				setProfile(editForm);
				setIsEditing(false);
			} catch (fallbackError) {
				console.error("Fallback save also failed:", fallbackError);
			}
		}
	};

	const handleSignOut = async () => {
		const supabase = getBrowserSupabase();
		await supabase.auth.signOut();
		router.push("/");
	};

	const unlockedAchievements = achievements.filter((a) => a.unlocked);
	const totalAchievements = achievements.length;
	const levelProgress = getLevelProgress(stats.totalXP, stats.currentLevel);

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
				<div className="max-w-7xl mx-auto space-y-6">
					{/* Level Progress Banner */}
					<GlassCard className="p-6 bg-gradient-to-r from-purple-500/20 to-blue-500/20 border-purple-500/30">
						<div className="flex items-center justify-between">
							<div>
								<h3 className="text-xl font-bold text-white mb-1">
									🎮 Experience Level
								</h3>
								<p className="text-white/90">
									Total XP: {stats.totalXP.toLocaleString()}
								</p>
								<p className="text-white/70 text-sm">
									{levelProgress.nextLevelXP -
										levelProgress.currentLevelXP}{" "}
									XP to next level
								</p>
							</div>
							<div className="text-right">
								<div className="text-3xl font-bold text-white">
									Lv. {stats.currentLevel}
								</div>
								<div className="text-white/70 text-sm">
									{levelProgress.progressPercent}% Complete
								</div>
							</div>
						</div>
						<LevelProgress
							totalXP={stats.totalXP}
							currentLevel={stats.currentLevel}
							xpToNextLevel={stats.xpToNextLevel}
							className="mt-4"
						/>
					</GlassCard>

					{/* Streak Motivation Banner */}
					<GlassCard className="p-6 bg-gradient-to-r from-orange-500/20 to-red-500/20 border-orange-500/30">
						<div className="flex items-center justify-between">
							<div>
								<h3 className="text-xl font-bold text-white mb-1">
									🔥 Streak Status
								</h3>
								<p className="text-white/90">
									{getStreakMotivation()}
								</p>
								<p className="text-white/70 text-sm">
									Longest streak: {stats.longestStreak} days
								</p>
							</div>
							<div className="text-right">
								<div className="text-3xl font-bold text-white">
									{stats.currentStreak}
								</div>
								<div className="text-white/70 text-sm">
									Current Streak
								</div>
							</div>
						</div>
					</GlassCard>

					<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
						{/* Profile Info */}
						<div className="lg:col-span-1">
							<GlassCard className="p-6 text-center">
								{isEditing ? (
									<div className="space-y-4">
										<AvatarSelector
											selectedAvatar={editForm.avatar}
											onAvatarChange={(avatar) =>
												setEditForm((prev) => ({
													...prev,
													avatar,
												}))
											}
											className="mx-auto"
										/>
										<input
											type="text"
											value={editForm.displayName}
											onChange={(e) =>
												setEditForm((prev) => ({
													...prev,
													displayName: e.target.value,
												}))
											}
											className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400"
											placeholder="Display Name"
											maxLength={20}
										/>
										<textarea
											value={editForm.bio}
											onChange={(e) =>
												setEditForm((prev) => ({
													...prev,
													bio: e.target.value,
												}))
											}
											className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
											placeholder="Tell us about yourself..."
											rows={3}
											maxLength={100}
										/>
										<div className="flex gap-2">
											<button
												onClick={saveProfile}
												className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
											>
												Save
											</button>
											<button
												onClick={() => {
													setEditForm(profile);
													setIsEditing(false);
												}}
												className="flex-1 px-4 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
											>
												Cancel
											</button>
										</div>
									</div>
								) : (
									<div>
										<div className="relative">
											<div className="w-24 h-24 bg-white/20 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl">
												{profile.avatar}
											</div>
											<button
												onClick={() =>
													setIsEditing(true)
												}
												className="absolute bottom-2 right-1/2 transform translate-x-12 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white hover:bg-blue-600 transition-colors"
												aria-label="Edit profile"
											>
												✏️
											</button>
										</div>
										<h2 className="text-2xl font-bold text-white mb-2">
											{profile.displayName ||
												user.email?.split("@")[0]}
										</h2>
										<p className="text-white/70 mb-4">
											{user.email}
										</p>
										{profile.bio && (
											<p className="text-white/60 text-sm mb-4 italic">
												&ldquo;{profile.bio}&rdquo;
											</p>
										)}
										<div className="text-center">
											<div className="text-3xl font-bold text-white mb-1">
												Lv. {stats.currentLevel}
											</div>
											<p className="text-white/70 text-sm">
												{stats.totalXP.toLocaleString()}{" "}
												XP
											</p>
										</div>
									</div>
								)}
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
										<span>Current Streak</span>
										<span className="text-white font-semibold">
											{stats.currentStreak} days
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
										<span>Total XP</span>
										<span className="text-white font-semibold">
											{stats.totalXP.toLocaleString()}
										</span>
									</div>
								</div>
							</GlassCard>
						</div>

						{/* Main Content */}
						<div className="lg:col-span-2 space-y-6">
							{/* Game Performance - Updated with new games */}
							<GlassCard className="p-6">
								<h3 className="text-2xl font-bold text-white mb-6">
									Game Performance
								</h3>
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									{[
										{
											icon: "🧠",
											name: "Memory Match",
											key: "memory-match",
										},
										{
											icon: "🔢",
											name: "Sequence Recall",
											key: "sequence-recall",
										},
										{
											icon: "🎯",
											name: "Attention Grid",
											key: "attention-grid",
										},
										{
											icon: "🔵",
											name: "Memory Matrix",
											key: "memory-matrix",
										},
										{
											icon: "🎨",
											name: "Simon Game",
											key: "simon-game",
										},
										{
											icon: "🔍",
											name: "Word Search",
											key: "word-search",
										},
										{
											icon: "🧩",
											name: "Sudoku",
											key: "sudoku",
										},
										{
											icon: "➕",
											name: "Math Challenge",
											key: "math-challenge",
										},
										{
											icon: "🧠",
											name: "N-Back",
											key: "n-back",
										},
										{
											icon: "📝",
											name: "Crossword",
											key: "crossword",
										},
										{
											icon: "🎴",
											name: "Matching Pairs",
											key: "matching-pairs",
										},
									].map((game) => (
										<div
											key={game.key}
											className="text-center"
										>
											<div className="text-2xl mb-2">
												{game.icon}
											</div>
											<h4 className="text-white font-semibold mb-2">
												{game.name}
											</h4>
											<div className="text-3xl font-bold text-white mb-1">
												{stats.bestScores[game.key] ||
													0}
											</div>
											<p className="text-white/70 text-sm">
												Best Score
											</p>
										</div>
									))}
								</div>
							</GlassCard>

							{/* Achievements */}
							<GlassCard className="p-6">
								<h3 className="text-2xl font-bold text-white mb-6">
									Achievements ({unlockedAchievements.length}/
									{totalAchievements})
								</h3>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{achievements
										.slice(0, 12)
										.map((achievement) => (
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
								{achievements.length > 12 && (
									<div className="text-center mt-4">
										<p className="text-white/60 text-sm">
											And {achievements.length - 12} more
											achievements...
										</p>
									</div>
								)}
							</GlassCard>

							{/* Recent Activity */}
							<GlassCard className="p-6">
								<h3 className="text-2xl font-bold text-white mb-6">
									Recent Activity
								</h3>
								<div className="space-y-4">
									{stats.totalGamesPlayed > 0 ? (
										<div className="text-center py-8">
											<div className="text-4xl mb-4">
												🎮
											</div>
											<p className="text-white/70">
												Game activity tracking coming
												soon!
												{/* eslint-disable-next-line react/no-unescaped-entities */}
												You&apos;ve played{" "}
												{stats.totalGamesPlayed} games
												total and earned{" "}
												{stats.totalXP.toLocaleString()}{" "}
												XP!
											</p>
										</div>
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

function getStreakMotivation() {
	const stats = getUserStats();
	const streak = stats.currentStreak;

	if (streak === 0) {
		return "Start your first streak today! 🔥";
	} else if (streak < 3) {
		return `You're on a ${streak}-day streak! Keep it going! 💪`;
	} else if (streak < 7) {
		return `${streak} days strong! You're building great habits! 🚀`;
	} else if (streak < 14) {
		return `Amazing ${streak}-day streak! You're unstoppable! ⚡`;
	} else if (streak < 30) {
		return `${streak} days of brilliance! Consistency is key! 🧠`;
	} else {
		return `LEGENDARY ${streak}-day streak! You're a mind training master! 👑`;
	}
}
