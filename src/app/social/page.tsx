"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
	getFriends,
	addFriend,
	removeFriend,
	getSocialChallenges,
	createChallenge,
	joinChallenge,
	getFriendActivity,
	getSocialAchievements,
	unlockSocialAchievement,
	Friend,
	SocialChallenge,
	Achievement,
} from "@/lib/social";
import Sidebar from "@/components/Sidebar";
import GlassCard from "@/components/GlassCard";

interface FriendActivity {
	friend: Friend;
	activity: string;
	timestamp: string;
}

interface SocialAchievement extends Achievement {
	category: "social";
}

export default function SocialPage() {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [user, setUser] = useState<{ email?: string } | null>(null);
	const [friends, setFriends] = useState<Friend[]>([]);
	const [challenges, setChallenges] = useState<SocialChallenge[]>([]);
	const [friendActivity, setFriendActivity] = useState<FriendActivity[]>([]);
	const [socialAchievements, setSocialAchievements] = useState<Achievement[]>(
		[]
	);
	const [activeTab, setActiveTab] = useState<
		"friends" | "challenges" | "activity" | "achievements"
	>("friends");
	const router = useRouter();

	useEffect(() => {
		const supabase = getBrowserSupabase();
		supabase.auth
			.getUser()
			.then((res: { data: { user: { email?: string } | null } }) => {
				if (res.data.user) {
					setUser(res.data.user);
					loadSocialData();
				} else {
					router.push("/signin");
				}
			});
	}, [router]);

	const loadSocialData = () => {
		setFriends(getFriends());
		setChallenges(getSocialChallenges());
		setFriendActivity(getFriendActivity());
		setSocialAchievements(getSocialAchievements());
	};

	const handleSignOut = async () => {
		const supabase = getBrowserSupabase();
		await supabase.auth.signOut();
		router.push("/");
	};

	const handleAddFriend = () => {
		const friendName = prompt("Enter friend's name or ID:");
		if (friendName) {
			addFriend(`friend${Date.now()}`);
			loadSocialData();
			unlockSocialAchievement("first-friend");
		}
	};

	const handleCreateChallenge = () => {
		const gameType = prompt(
			"Choose game (memory-match, sudoku, word-search, math-challenge):"
		);
		const targetScore = parseInt(prompt("Target score:") || "0");

		if (gameType && targetScore > 0) {
			createChallenge({
				creatorId: "user1",
				creatorName: user?.email?.split("@")[0] || "You",
				gameType,
				targetScore,
				timeLimit: 300,
				expiresAt: new Date(
					Date.now() + 7 * 24 * 60 * 60 * 1000
				).toISOString(),
			});
			loadSocialData();
		}
	};

	const formatTimeAgo = (timestamp: string): string => {
		const now = new Date();
		const time = new Date(timestamp);
		const diffMs = now.getTime() - time.getTime();
		const diffMins = Math.floor(diffMs / (1000 * 60));
		const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
		const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

		if (diffMins < 1) return "Just now";
		if (diffMins < 60) return `${diffMins}m ago`;
		if (diffHours < 24) return `${diffHours}h ago`;
		return `${diffDays}d ago`;
	};

	const getGameIcon = (gameType: string): string => {
		const icons: Record<string, string> = {
			"memory-match": "🧠",
			sudoku: "🧩",
			"word-search": "🔍",
			"math-challenge": "➕",
			"simon-game": "🎨",
			"n-back": "🧠",
			crossword: "📝",
			"matching-pairs": "🎴",
		};
		return icons[gameType] || "🎮";
	};

	const tabs = [
		{ id: "friends", label: "Friends", icon: "👥", count: friends.length },
		{
			id: "challenges",
			label: "Challenges",
			icon: "🏆",
			count: challenges.length,
		},
		{ id: "activity", label: "Activity", icon: "📊" },
		{
			id: "achievements",
			label: "Achievements",
			icon: "🏅",
			count: socialAchievements.filter((a) => a.unlocked).length,
		},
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
								Social Hub
							</h1>
							<p className="text-white/70">
								Connect and compete with friends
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
					{/* Tabs */}
					<div className="flex flex-wrap gap-2 mb-6">
						{tabs.map((tab) => (
							<button
								key={tab.id}
								onClick={() =>
									setActiveTab(tab.id as typeof activeTab)
								}
								className={`flex items-center space-x-2 px-4 py-3 rounded-xl transition-all duration-200 ${
									activeTab === tab.id
										? "bg-blue-500 text-white shadow-lg"
										: "bg-white/10 text-white hover:bg-white/20"
								}`}
							>
								<span>{tab.icon}</span>
								<span>{tab.label}</span>
								{tab.count !== undefined && (
									<span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full">
										{tab.count}
									</span>
								)}
							</button>
						))}
					</div>

					{/* Friends Tab */}
					{activeTab === "friends" && (
						<div className="space-y-6">
							<div className="flex items-center justify-between">
								<h2 className="text-2xl font-bold text-white">
									Your Friends
								</h2>
								<button
									onClick={handleAddFriend}
									className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
								>
									➕ Add Friend
								</button>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
								{friends.map((friend) => (
									<GlassCard key={friend.id} className="p-4">
										<div className="flex items-center space-x-3 mb-3">
											<div className="relative">
												<div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
													<span className="text-xl">
														{friend.avatar}
													</span>
												</div>
												{friend.isOnline && (
													<div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
												)}
											</div>
											<div className="flex-1">
												<h3 className="text-white font-semibold">
													{friend.name}
												</h3>
												<div className="flex items-center space-x-3 text-sm text-white/70">
													<span>
														Lv.{friend.level}
													</span>
													<span>
														🔥{" "}
														{friend.currentStreak}
													</span>
												</div>
											</div>
										</div>
										<div className="text-xs text-white/60 mb-3">
											Last active:{" "}
											{formatTimeAgo(friend.lastActive)}
										</div>
										<div className="flex space-x-2">
											<button className="flex-1 px-3 py-2 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-colors text-sm">
												Challenge
											</button>
											<button
												onClick={() => {
													removeFriend(friend.id);
													loadSocialData();
												}}
												className="px-3 py-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
											>
												Remove
											</button>
										</div>
									</GlassCard>
								))}
							</div>
						</div>
					)}

					{/* Challenges Tab */}
					{activeTab === "challenges" && (
						<div className="space-y-6">
							<div className="flex items-center justify-between">
								<h2 className="text-2xl font-bold text-white">
									Social Challenges
								</h2>
								<button
									onClick={handleCreateChallenge}
									className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
								>
									🎯 Create Challenge
								</button>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								{challenges.map((challenge) => (
									<GlassCard
										key={challenge.id}
										className="p-6"
									>
										<div className="flex items-center space-x-3 mb-4">
											<span className="text-3xl">
												{getGameIcon(
													challenge.gameType
												)}
											</span>
											<div>
												{/* eslint-disable-next-line react/no-unescaped-entities */}
												<h3 className="text-white font-semibold text-lg">
													{challenge.creatorName}
													&apos;s Challenge
												</h3>
												<p className="text-white/70 capitalize">
													{challenge.gameType.replace(
														"-",
														" "
													)}
												</p>
											</div>
										</div>

										<div className="space-y-3 mb-4">
											<div className="flex justify-between text-white/80">
												<span>Target Score:</span>
												<span className="font-semibold">
													{challenge.targetScore}
												</span>
											</div>
											<div className="flex justify-between text-white/80">
												<span>Time Limit:</span>
												<span className="font-semibold">
													{Math.floor(
														challenge.timeLimit / 60
													)}
													m
												</span>
											</div>
											<div className="flex justify-between text-white/80">
												<span>Participants:</span>
												<span className="font-semibold">
													{
														challenge.participants
															.length
													}
												</span>
											</div>
										</div>

										<div className="flex space-x-2">
											<button
												onClick={() => {
													joinChallenge(
														challenge.id,
														"user1"
													);
													loadSocialData();
												}}
												className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
												disabled={challenge.participants.includes(
													"user1"
												)}
											>
												{challenge.participants.includes(
													"user1"
												)
													? "Joined"
													: "Join Challenge"}
											</button>
											<button className="px-4 py-2 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-colors">
												View Details
											</button>
										</div>

										<div className="mt-3 text-xs text-white/60">
											Expires:{" "}
											{new Date(
												challenge.expiresAt
											).toLocaleDateString()}
										</div>
									</GlassCard>
								))}
							</div>
						</div>
					)}

					{/* Activity Tab */}
					{activeTab === "activity" && (
						<div className="space-y-6">
							<h2 className="text-2xl font-bold text-white">
								Friend Activity
							</h2>

							<div className="space-y-4">
								{friendActivity.map((activity, index) => (
									<GlassCard key={index} className="p-4">
										<div className="flex items-center space-x-3">
											<div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
												<span>
													{activity.friend.avatar}
												</span>
											</div>
											<div className="flex-1">
												<p className="text-white">
													<span className="font-semibold">
														{activity.friend.name}
													</span>{" "}
													{activity.activity}
												</p>
												<p className="text-white/60 text-sm">
													{formatTimeAgo(
														activity.timestamp
													)}
												</p>
											</div>
											<div className="text-right text-sm text-white/70">
												<div>
													Lv.{activity.friend.level}
												</div>
												<div>
													🔥{" "}
													{
														activity.friend
															.currentStreak
													}
												</div>
											</div>
										</div>
									</GlassCard>
								))}
							</div>
						</div>
					)}

					{/* Achievements Tab */}
					{activeTab === "achievements" && (
						<div className="space-y-6">
							<h2 className="text-2xl font-bold text-white">
								Social Achievements
							</h2>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								{socialAchievements.map((achievement) => (
									<GlassCard
										key={achievement.id}
										className={`p-4 ${
											achievement.unlocked
												? "border-green-400/50"
												: "border-white/20"
										}`}
									>
										<div className="flex items-center space-x-3">
											<div
												className={`text-3xl ${
													achievement.unlocked
														? ""
														: "grayscale opacity-50"
												}`}
											>
												{achievement.icon}
											</div>
											<div className="flex-1">
												<h3
													className={`font-semibold ${
														achievement.unlocked
															? "text-white"
															: "text-white/50"
													}`}
												>
													{achievement.title}
												</h3>
												<p
													className={`text-sm ${
														achievement.unlocked
															? "text-white/70"
															: "text-white/40"
													}`}
												>
													{achievement.description}
												</p>
												<div className="flex items-center space-x-2 mt-2">
													<span
														className={`text-xs px-2 py-1 rounded-full ${
															achievement.rarity ===
															"legendary"
																? "bg-yellow-500/20 text-yellow-300"
																: achievement.rarity ===
																  "epic"
																? "bg-purple-500/20 text-purple-300"
																: achievement.rarity ===
																  "rare"
																? "bg-blue-500/20 text-blue-300"
																: "bg-gray-500/20 text-gray-300"
														}`}
													>
														{achievement.rarity.toUpperCase()}
													</span>
													{achievement.unlocked &&
														achievement.unlockedAt && (
															<span className="text-xs text-green-400">
																✓ Unlocked{" "}
																{formatTimeAgo(
																	achievement.unlockedAt
																)}
															</span>
														)}
												</div>
											</div>
										</div>
									</GlassCard>
								))}
							</div>
						</div>
					)}
				</div>
			</main>

			{/* Sidebar */}
			<Sidebar
				isOpen={isSidebarOpen}
				onClose={() => setIsSidebarOpen(false)}
				currentPath="/social"
			/>
		</div>
	);
}
