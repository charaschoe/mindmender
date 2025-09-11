// Social features for MindMender - friends, followers, and social challenges
// Handles friend relationships and social interactions

export interface Friend {
	id: string;
	name: string;
	avatar: string;
	level: number;
	currentStreak: number;
	lastActive: string;
	isOnline: boolean;
}

export interface SocialChallenge {
	id: string;
	creatorId: string;
	creatorName: string;
	gameType: string;
	targetScore: number;
	timeLimit: number;
	participants: string[];
	winners: string[];
	createdAt: string;
	expiresAt: string;
}

export interface Achievement {
	id: string;
	title: string;
	description: string;
	icon: string;
	unlocked: boolean;
	unlockedAt?: string;
	rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

const FRIENDS_STORAGE_KEY = "mindmender_friends";
const CHALLENGES_STORAGE_KEY = "mindmender_challenges";
const ACHIEVEMENTS_STORAGE_KEY = "mindmender_social_achievements";

// Mock friends data
const MOCK_FRIENDS: Friend[] = [
	{
		id: "friend1",
		name: "NeuroMaster",
		avatar: "🧠",
		level: 25,
		currentStreak: 28,
		lastActive: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
		isOnline: true,
	},
	{
		id: "friend2",
		name: "BrainTrainer",
		avatar: "🏆",
		level: 23,
		currentStreak: 21,
		lastActive: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
		isOnline: false,
	},
	{
		id: "friend3",
		name: "MemoryKing",
		avatar: "👑",
		level: 22,
		currentStreak: 19,
		lastActive: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
		isOnline: true,
	},
	{
		id: "friend4",
		name: "CognitivePro",
		avatar: "⚡",
		level: 21,
		currentStreak: 17,
		lastActive: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
		isOnline: false,
	},
];

export function getFriends(): Friend[] {
	try {
		const stored = localStorage.getItem(FRIENDS_STORAGE_KEY);
		if (stored) {
			return JSON.parse(stored);
		}
		// Return mock friends for demo
		return MOCK_FRIENDS;
	} catch (error) {
		console.error("Failed to load friends:", error);
		return [];
	}
}

export function addFriend(friendId: string): boolean {
	try {
		const friends = getFriends();
		// In a real app, you'd fetch friend data from server
		const newFriend: Friend = {
			id: friendId,
			name: `Player${friendId}`,
			avatar: "👤",
			level: Math.floor(Math.random() * 20) + 1,
			currentStreak: Math.floor(Math.random() * 30),
			lastActive: new Date().toISOString(),
			isOnline: Math.random() > 0.5,
		};
		friends.push(newFriend);
		localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(friends));
		return true;
	} catch (error) {
		console.error("Failed to add friend:", error);
		return false;
	}
}

export function removeFriend(friendId: string): boolean {
	try {
		const friends = getFriends();
		const updatedFriends = friends.filter(f => f.id !== friendId);
		localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(updatedFriends));
		return true;
	} catch (error) {
		console.error("Failed to remove friend:", error);
		return false;
	}
}

export function getSocialChallenges(): SocialChallenge[] {
	try {
		const stored = localStorage.getItem(CHALLENGES_STORAGE_KEY);
		if (stored) {
			return JSON.parse(stored);
		}
		// Return mock challenges
		return [
			{
				id: "challenge1",
				creatorId: "friend1",
				creatorName: "NeuroMaster",
				gameType: "memory-match",
				targetScore: 50,
				timeLimit: 300, // 5 minutes
				participants: ["user1", "friend2"],
				winners: ["user1"],
				createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
				expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
			},
			{
				id: "challenge2",
				creatorId: "friend3",
				creatorName: "MemoryKing",
				gameType: "sudoku",
				targetScore: 200,
				timeLimit: 600, // 10 minutes
				participants: ["user1"],
				winners: [],
				createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
				expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
			},
		];
	} catch (error) {
		console.error("Failed to load challenges:", error);
		return [];
	}
}

export function createChallenge(challenge: Omit<SocialChallenge, 'id' | 'createdAt' | 'participants' | 'winners'>): boolean {
	try {
		const challenges = getSocialChallenges();
		const newChallenge: SocialChallenge = {
			...challenge,
			id: `challenge${Date.now()}`,
			createdAt: new Date().toISOString(),
			participants: [],
			winners: [],
		};
		challenges.push(newChallenge);
		localStorage.setItem(CHALLENGES_STORAGE_KEY, JSON.stringify(challenges));
		return true;
	} catch (error) {
		console.error("Failed to create challenge:", error);
		return false;
	}
}

export function joinChallenge(challengeId: string, userId: string): boolean {
	try {
		const challenges = getSocialChallenges();
		const challenge = challenges.find(c => c.id === challengeId);
		if (challenge && !challenge.participants.includes(userId)) {
			challenge.participants.push(userId);
			localStorage.setItem(CHALLENGES_STORAGE_KEY, JSON.stringify(challenges));
			return true;
		}
		return false;
	} catch (error) {
		console.error("Failed to join challenge:", error);
		return false;
	}
}

export function getSocialAchievements(): Achievement[] {
	try {
		const stored = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
		if (stored) {
			return JSON.parse(stored);
		}
		// Return mock achievements
		return [
			{
				id: "first-friend",
				title: "Social Butterfly",
				description: "Add your first friend",
				icon: "👥",
				unlocked: false,
				rarity: "common",
			},
			{
				id: "challenge-winner",
				title: "Challenge Champion",
				description: "Win your first social challenge",
				icon: "🏆",
				unlocked: false,
				rarity: "rare",
			},
			{
				id: "streak-competitor",
				title: "Streak Competitor",
				description: "Maintain a longer streak than a friend",
				icon: "🔥",
				unlocked: false,
				rarity: "epic",
			},
			{
				id: "social-gamer",
				title: "Social Gamer",
				description: "Play 50 games with friends",
				icon: "🎮",
				unlocked: false,
				rarity: "legendary",
			},
		];
	} catch (error) {
		console.error("Failed to load achievements:", error);
		return [];
	}
}

export function unlockSocialAchievement(achievementId: string): void {
	try {
		const achievements = getSocialAchievements();
		const achievement = achievements.find(a => a.id === achievementId);
		if (achievement && !achievement.unlocked) {
			achievement.unlocked = true;
			achievement.unlockedAt = new Date().toISOString();
			localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(achievements));
		}
	} catch (error) {
		console.error("Failed to unlock achievement:", error);
	}
}

export function getFriendActivity(): Array<{
	friend: Friend;
	activity: string;
	timestamp: string;
}> {
	const friends = getFriends();
	const activities: Array<{
		friend: Friend;
		activity: string;
		timestamp: string;
	}> = [];

	friends.forEach(friend => {
		// Generate mock activities
		const activitiesList = [
			`completed a ${getRandomGame()} challenge`,
			`achieved a ${friend.currentStreak} day streak`,
			`reached level ${friend.level}`,
			`won a social challenge`,
			`improved their memory score`,
		];

		activities.push({
			friend,
			activity: activitiesList[Math.floor(Math.random() * activitiesList.length)],
			timestamp: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24).toISOString(),
		});
	});

	return activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

function getRandomGame(): string {
	const games = ["memory", "sudoku", "word search", "math", "N-back"];
	return games[Math.floor(Math.random() * games.length)];
}

export function getChallengeLeaderboard(challengeId: string): Array<{
	userId: string;
	userName: string;
	score: number;
	completionTime: number;
	rank: number;
}> {
	console.log("[DEBUG] getChallengeLeaderboard called with challengeId:", challengeId);
	// Mock leaderboard data
	return [
		{ userId: "user1", userName: "You", score: 85, completionTime: 245, rank: 1 },
		{ userId: "friend1", userName: "NeuroMaster", score: 78, completionTime: 267, rank: 2 },
		{ userId: "friend2", userName: "BrainTrainer", score: 72, completionTime: 289, rank: 3 },
	];
}