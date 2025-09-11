"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import Sidebar from "@/components/Sidebar";
import GlassCard from "@/components/GlassCard";

export default function SettingsPage() {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [user, setUser] = useState<{ email?: string } | null>(null);
	const [settings, setSettings] = useState({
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
	});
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

	const handleSettingChange = (key: string, value: string | boolean) => {
		setSettings((prev) => ({
			...prev,
			[key]: value,
		}));
	};

	const handleAccessibilityChange = (key: string, value: boolean) => {
		setSettings((prev) => ({
			...prev,
			accessibility: {
				...prev.accessibility,
				[key]: value,
			},
		}));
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
							<div>
								<label className="block text-white font-medium mb-2">
									Display Name
								</label>
								<input
									type="text"
									value={user.email?.split("@")[0] || ""}
									disabled
									className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/40 disabled:opacity-50"
								/>
							</div>
						</div>
					</GlassCard>

					{/* Game Settings */}
					<GlassCard className="p-6">
						<h2 className="text-2xl font-bold text-white mb-6">
							Game Preferences
						</h2>
						<div className="space-y-6">
							<div>
								<label className="block text-white font-medium mb-3">
									Difficulty Level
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
											<span className="text-white capitalize">
												{level}
											</span>
										</label>
									))}
								</div>
							</div>

							<div>
								<label className="block text-white font-medium mb-3">
									Daily Reminder Time
								</label>
								<input
									type="time"
									value={settings.reminderTime}
									onChange={(e) =>
										handleSettingChange(
											"reminderTime",
											e.target.value
										)
									}
									className="px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-white/40"
								/>
							</div>
						</div>
					</GlassCard>

					{/* Notification Settings */}
					<GlassCard className="p-6">
						<h2 className="text-2xl font-bold text-white mb-6">
							Notifications
						</h2>
						<div className="space-y-4">
							<label className="flex items-center justify-between">
								<span className="text-white">
									Push Notifications
								</span>
								<input
									type="checkbox"
									checked={settings.notifications}
									onChange={(e) =>
										handleSettingChange(
											"notifications",
											e.target.checked
										)
									}
									className="w-5 h-5 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-2 focus:ring-white/40"
								/>
							</label>
							<label className="flex items-center justify-between">
								<span className="text-white">
									Sound Effects
								</span>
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
