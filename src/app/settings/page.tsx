"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
	getNotificationSettings,
	saveNotificationSettings,
	requestNotificationPermission,
	initializeNotifications,
	getStreakMotivation,
	getNextMilestone,
} from "@/lib/notifications";
import { getUserStats } from "@/lib/scoring";
import Sidebar from "@/components/Sidebar";
import GlassCard from "@/components/GlassCard";

export default function SettingsPage() {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [user, setUser] = useState<{ email?: string } | null>(null);
	const [settings, setSettings] = useState(() => {
		const saved = localStorage.getItem('mindmender-settings');
		return saved ? JSON.parse(saved) : {
			notifications: true,
			darkMode: true,
			soundEffects: true,
			difficulty: "medium",
			reminderTime: "09:00",
			accessibility: {
				highContrast: false,
				largeText: false,
				reducedMotion: false,
			},
		};
	});
	const [notificationSettings, setNotificationSettings] = useState(() =>
		getNotificationSettings()
	);
	const [notificationPermission, setNotificationPermission] =
		useState<NotificationPermission>("default");
	const [streakData] = useState(() => getUserStats());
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

		// Check notification permission
		if ("Notification" in window) {
			setNotificationPermission(Notification.permission);
		}

		// Apply saved theme settings
		const savedSettings = localStorage.getItem('mindmender-settings');
		if (savedSettings) {
			const parsed = JSON.parse(savedSettings);
			setSettings(parsed);
			applyThemeSettings(parsed.darkMode, 'darkMode');
			applyThemeSettings(parsed.accessibility, 'accessibility');
		}
	}, [router]);

	const handleSignOut = async () => {
		const supabase = getBrowserSupabase();
		await supabase.auth.signOut();
		router.push("/");
	};

	const handleSettingChange = (key: string, value: string | boolean) => {
		setSettings((prev) => {
			const newSettings = {
				...prev,
				[key]: value,
			};
			localStorage.setItem('mindmender-settings', JSON.stringify(newSettings));
			return newSettings;
		});
		applyThemeSettings(value, key);
	};

	const applyThemeSettings = (value: string | boolean, key: string) => {
		const html = document.documentElement;
		if (key === 'darkMode') {
			if (value) {
				html.classList.add('dark');
			} else {
				html.classList.remove('dark');
			}
		} else if (key === 'accessibility') {
			const acc = settings.accessibility;
			if (acc.highContrast) html.classList.add('high-contrast');
			else html.classList.remove('high-contrast');
			if (acc.largeText) html.classList.add('large-text');
			else html.classList.remove('large-text');
			if (acc.reducedMotion) html.classList.add('reduced-motion');
			else html.classList.remove('reduced-motion');
		}
	};

	const handleAccessibilityChange = (key: string, value: boolean) => {
		setSettings((prev) => {
			const newSettings = {
				...prev,
				accessibility: {
					...prev.accessibility,
					[key]: value,
				},
			};
			localStorage.setItem('mindmender-settings', JSON.stringify(newSettings));
			return newSettings;
		});
		applyThemeSettings(value, 'accessibility');
	};

	const handleNotificationChange = (key: string, value: string | boolean) => {
		const newSettings = { ...notificationSettings, [key]: value };
		setNotificationSettings(newSettings);
		saveNotificationSettings(newSettings);

		// Re-initialize notifications if enabled
		if (newSettings.enabled) {
			initializeNotifications();
		}
	};

	const requestNotificationAccess = async () => {
		const permission = await requestNotificationPermission();
		setNotificationPermission(permission);

		if (permission === "granted") {
			handleNotificationChange("enabled", true);
		}
	};

	const streakMotivation = getStreakMotivation();
	const nextMilestone = getNextMilestone(streakData.currentStreak);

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
								Settings
							</h1>
							<p className="text-white/70">
								Customize your MindMender experience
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
				<div className="max-w-4xl mx-auto space-y-6">
					{/* Streak Motivation Banner */}
					<GlassCard className="p-6 bg-gradient-to-r from-orange-500/20 to-red-500/20 border-orange-500/30">
						<div className="flex items-center justify-between">
							<div>
								<h3 className="text-xl font-bold text-white mb-1">
									🔥 Streak Status
								</h3>
								<p className="text-white/90">
									{streakMotivation}
								</p>
								<p className="text-white/70 text-sm mt-1">
									Next milestone: {nextMilestone.milestone}{" "}
									days ({nextMilestone.daysLeft} days to go!)
								</p>
							</div>
							<div className="text-right">
								<div className="text-3xl font-bold text-white">
									{streakData.currentStreak}
								</div>
								<div className="text-white/70 text-sm">
									Current Streak
								</div>
							</div>
						</div>
					</GlassCard>

					{/* Account Settings */}
					<GlassCard className="p-6">
						<h2 className="text-2xl font-bold text-white mb-6">
							Account
						</h2>
						<div className="space-y-4">
							<div>
								<label className="block text-white font-medium mb-2">
									Email Address
								</label>
								<input
									type="email"
									value={user.email || ""}
									disabled
									className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/40 disabled:opacity-50"
								/>
							</div>
						</div>
					</GlassCard>

					{/* Notification Settings */}
					<GlassCard className="p-6">
						<h2 className="text-2xl font-bold text-white mb-6">
							Notifications & Reminders
						</h2>

						{notificationPermission !== "granted" && (
							<div className="mb-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg">
								<p className="text-blue-200 mb-3">
									Enable notifications to get daily reminders
									and streak alerts!
								</p>
								<button
									onClick={requestNotificationAccess}
									className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
								>
									Enable Notifications
								</button>
							</div>
						)}

						<div className="space-y-6">
							<label className="flex items-center justify-between">
								<div>
									<span className="text-white font-medium">
										Push Notifications
									</span>
									<p className="text-white/60 text-sm">
										Receive notifications in your browser
									</p>
								</div>
								<input
									type="checkbox"
									checked={notificationSettings.enabled}
									onChange={(e) =>
										handleNotificationChange(
											"enabled",
											e.target.checked
										)
									}
									disabled={
										notificationPermission !== "granted"
									}
									className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40 disabled:opacity-50"
								/>
							</label>

							<div>
								<label className="block text-white font-medium mb-2">
									Daily Reminder Time
								</label>
								<p className="text-white/60 text-sm mb-3">
									When should we remind you to play?
								</p>
								<input
									type="time"
									value={
										notificationSettings.dailyReminderTime
									}
									onChange={(e) =>
										handleNotificationChange(
											"dailyReminderTime",
											e.target.value
										)
									}
									disabled={!notificationSettings.enabled}
									className="px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-white/40 disabled:opacity-50"
								/>
							</div>

							<label className="flex items-center justify-between">
								<div>
									<span className="text-white font-medium">
										Streak Reminders
									</span>
									<p className="text-white/60 text-sm">
										Get notified when your streak is in
										danger
									</p>
								</div>
								<input
									type="checkbox"
									checked={
										notificationSettings.streakReminders
									}
									onChange={(e) =>
										handleNotificationChange(
											"streakReminders",
											e.target.checked
										)
									}
									disabled={!notificationSettings.enabled}
									className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40 disabled:opacity-50"
								/>
							</label>

							<label className="flex items-center justify-between">
								<div>
									<span className="text-white font-medium">
										Achievement Notifications
									</span>
									<p className="text-white/60 text-sm">
										Celebrate when you unlock new
										achievements
									</p>
								</div>
								<input
									type="checkbox"
									checked={
										notificationSettings.achievementNotifications
									}
									onChange={(e) =>
										handleNotificationChange(
											"achievementNotifications",
											e.target.checked
										)
									}
									disabled={!notificationSettings.enabled}
									className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40 disabled:opacity-50"
								/>
							</label>

							<label className="flex items-center justify-between">
								<div>
									<span className="text-white font-medium">
										Weekly Summary
									</span>
									<p className="text-white/60 text-sm">
										Receive a summary of your weekly
										progress
									</p>
								</div>
								<input
									type="checkbox"
									checked={notificationSettings.weeklySummary}
									onChange={(e) =>
										handleNotificationChange(
											"weeklySummary",
											e.target.checked
										)
									}
									disabled={!notificationSettings.enabled}
									className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40 disabled:opacity-50"
								/>
							</label>
						</div>
					</GlassCard>

					{/* Game Settings */}
						<GlassCard className="p-6 glass">
							<h2 className="text-2xl font-bold glass-secondary mb-6">
								Game Preferences
							</h2>
							<div className="space-y-6">
								<div>
									<label className="block glass-secondary font-medium mb-3">
										Default Difficulty Level
									</label>
									<div className="flex space-x-4">
										{["easy", "medium", "hard"].map((level) => (
											<label
												key={level}
												className="flex items-center"
											>
												<input
													type="radio"
													name="difficulty"
													value={level}
													checked={
														settings.difficulty ===
														level
													}
													onChange={(e) =>
														handleSettingChange(
															"difficulty",
															e.target.value
														)
													}
													className="mr-2 focus:ring-2 focus:ring-white/40"
												/>
												<span className="glass-secondary capitalize">
													{level}
												</span>
											</label>
										))}
									</div>
								</div>
				
								<label className="flex items-center justify-between">
									<div>
										<span className="glass-secondary font-medium">
											Sound Effects
										</span>
										<p className="glass-secondary text-sm">
											Play sounds for game interactions
										</p>
									</div>
									<input
										type="checkbox"
										checked={settings.soundEffects}
										onChange={(e) =>
											handleSettingChange(
												"soundEffects",
												e.target.checked
											)
										}
										className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40"
									/>
								</label>
							</div>
						</GlassCard>
				
						{/* Theme Settings */}
						<GlassCard className="p-6 glass">
							<h2 className="text-2xl font-bold glass-secondary mb-6">
								Appearance
							</h2>
							<div className="space-y-4">
								<label className="flex items-center justify-between">
									<div>
										<span className="glass-secondary font-medium">
											Dark Mode
										</span>
										<p className="glass-secondary text-sm">
											Switch to dark theme
										</p>
									</div>
									<input
										type="checkbox"
										checked={settings.darkMode}
										onChange={(e) =>
											handleSettingChange(
												"darkMode",
												e.target.checked
											)
										}
										className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40"
									/>
								</label>
							</div>
						</GlassCard>

					{/* Accessibility Settings */}
					<GlassCard className="p-6">
						<h2 className="text-2xl font-bold text-white mb-6">
							Accessibility
						</h2>
						<div className="space-y-4">
							<label className="flex items-center justify-between">
								<span className="text-white">
									High Contrast Mode
								</span>
								<input
									type="checkbox"
									checked={
										settings.accessibility.highContrast
									}
									onChange={(e) =>
										handleAccessibilityChange(
											"highContrast",
											e.target.checked
										)
									}
									className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40"
								/>
							</label>
							<label className="flex items-center justify-between">
								<span className="text-white">Large Text</span>
								<input
									type="checkbox"
									checked={settings.accessibility.largeText}
									onChange={(e) =>
										handleAccessibilityChange(
											"largeText",
											e.target.checked
										)
									}
									className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40"
								/>
							</label>
							<label className="flex items-center justify-between">
								<span className="text-white">
									Reduce Motion
								</span>
								<input
									type="checkbox"
									checked={
										settings.accessibility.reducedMotion
									}
									onChange={(e) =>
										handleAccessibilityChange(
											"reducedMotion",
											e.target.checked
										)
									}
									className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40"
								/>
							</label>
						</div>
					</GlassCard>

					{/* Data Management */}
					<GlassCard className="p-6">
						<h2 className="text-2xl font-bold text-white mb-6">
							Data Management
						</h2>
						<div className="space-y-4">
							<button className="w-full px-4 py-3 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/40">
								Export My Data
							</button>
							<button className="w-full px-4 py-3 bg-red-500/20 text-red-300 border border-red-500/30 rounded-xl hover:bg-red-500/30 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/40">
								Delete Account
							</button>
						</div>
					</GlassCard>
				</div>
			</main>

			{/* Sidebar */}
			<Sidebar
				isOpen={isSidebarOpen}
				onClose={() => setIsSidebarOpen(false)}
				currentPath="/settings"
			/>
		</div>
	);
}
