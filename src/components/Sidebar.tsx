"use client";
import { useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import GlassCard from "./GlassCard";
import { getUserStats } from "@/lib/scoring";
import { getNotificationSettings } from "@/lib/notifications";
import { getBrowserSupabase } from "@/lib/supabase/client";

interface SidebarProps {
	isOpen: boolean;
	onClose: () => void;
	currentPath: string;
}

export default function Sidebar({
	isOpen,
	onClose,
	currentPath,
}: SidebarProps) {
	const sidebarRef = useRef<HTMLDivElement>(null);
	const firstMenuItemRef = useRef<HTMLAnchorElement>(null);
	const router = useRouter();
	const supabase = useMemo(() => getBrowserSupabase(), []);

	const menuItems = [
		{ name: "Dashboard", href: "/dashboard", icon: "🏠" },
		{ name: "Memory Match", href: "/games/memory-match", icon: "🧠" },
		{ name: "Sequence Recall", href: "/games/sequence-recall", icon: "🔢" },
		{ name: "Attention Grid", href: "/games/attention-grid", icon: "🎯" },
		{ name: "Progress", href: "/progress", icon: "📊" },
		{ name: "Leaderboard", href: "/leaderboard", icon: "🏆" },
		{ name: "Social", href: "/social", icon: "👥" },
		{ name: "Profile", href: "/profile", icon: "👤" },
		{ name: "Settings", href: "/settings", icon: "⚙️" },
	];

	// Focus management for accessibility
	useEffect(() => {
		if (isOpen && firstMenuItemRef.current) {
			firstMenuItemRef.current.focus();
		}
	}, [isOpen]);

	// Handle escape key
	useEffect(() => {
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === "Escape" && isOpen) {
				onClose();
			}
		};

		document.addEventListener("keydown", handleEscape);
		return () => document.removeEventListener("keydown", handleEscape);
	}, [isOpen, onClose]);

	const userStats = getUserStats();
	const notificationsEnabled = getNotificationSettings().enabled;

	const handleLogout = async () => {
		if (confirm('Are you sure you want to sign out?')) {
			await supabase.auth.signOut();
			router.push('/');
		}
	};

	return (
		<>
			{/* Overlay */}
			{isOpen && (
				<div
					className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
					onClick={onClose}
					aria-hidden="true"
				/>
			)}

			{/* Sidebar */}
			<div
				ref={sidebarRef}
				className={`
          fixed top-0 left-0 h-full w-64 z-50 transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:z-auto
        `}
				role="navigation"
				aria-label="Main navigation"
			>
				<GlassCard className="h-full p-6 flex flex-col">
					{/* Header */}
					<div className="flex items-center justify-between mb-8">
						<h2 className="text-xl font-bold text-white">
							MindMender
						</h2>
						<button
							onClick={onClose}
							className="lg:hidden text-white/70 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/40 rounded-lg p-1"
							aria-label="Close navigation menu"
						>
							✕
						</button>
					</div>

					{/* Navigation Menu */}
					<nav className="space-y-2 flex-1" role="menubar">
						{menuItems.map((item, index) => (
							<a
								key={item.name}
								ref={index === 0 ? firstMenuItemRef : undefined}
								href={item.href}
								className={`
                  flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200
                  focus:outline-none focus:ring-2 focus:ring-white/40 focus:bg-white/10
                  ${
						currentPath === item.href
							? "bg-white/20 text-white"
							: "text-white/70 hover:bg-white/10 hover:text-white"
					}
                `}
								role="menuitem"
								aria-current={
									currentPath === item.href
										? "page"
										: undefined
								}
								aria-label={`Navigate to ${item.name}`}
							>
								<span className="text-xl" aria-hidden="true">
									{item.icon}
								</span>
								<span className="font-medium">{item.name}</span>
							</a>
						))}
					</nav>

					{/* Enhanced User Profile Section */}
					<div className="mt-6">
						{/* Visual Separator */}
						<div className="relative mb-6">
							<div className="absolute inset-0 flex items-center">
								<div className="w-full border-t border-white/30"></div>
							</div>
							<div className="relative flex justify-center">
								<div className="bg-gradient-to-r from-transparent via-white/20 to-transparent px-4 py-1 rounded-full">
									<span className="text-xs text-white/60 font-medium">USER PROFILE</span>
								</div>
							</div>
						</div>

						{/* User Profile Card */}
						<div className="bg-gradient-to-br from-white/15 to-white/5 rounded-xl p-4 border border-white/20 shadow-lg">
							{/* User Avatar and Info */}
							<div className="flex items-center space-x-3 mb-3">
								<div className="relative">
									<div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
										<span className="text-2xl" aria-hidden="true">
											👤
										</span>
									</div>
									{/* Level indicator */}
									<div className="absolute -bottom-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center shadow-md">
										<span className="text-xs font-bold text-black">
											{userStats.currentLevel}
										</span>
									</div>
								</div>
								<div className="flex-1 min-w-0">
									<h4 className="text-white font-semibold text-sm truncate">
										User Profile
									</h4>
									<div className="flex items-center space-x-2">
										<div className="flex items-center space-x-1">
											<span className="text-yellow-400 text-xs">🔥</span>
											<span className="text-white/80 text-xs">
												{userStats.currentStreak} streak
											</span>
										</div>
										<div className="flex items-center space-x-1">
											<span className="text-blue-400 text-xs">⭐</span>
											<span className="text-white/80 text-xs">
												Lv.{userStats.currentLevel}
											</span>
										</div>
									</div>
								</div>
							</div>

							{/* Profile Button */}
							<a
								href="/profile"
								className="w-full flex items-center justify-between px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors group"
								aria-label="View profile"
							>
								<span className="text-white/90 text-sm font-medium">View Profile</span>
								<span className="text-white/60 group-hover:text-white transition-colors">
									→
								</span>
							</a>

							{/* Quick Actions */}
							<div className="grid grid-cols-2 gap-2 mt-3">
								<button
									onClick={() => window.location.href = '/settings'}
									className="flex items-center justify-center space-x-2 px-3 py-2 bg-white/5 hover:bg-white/15 rounded-lg transition-colors group"
									aria-label="Go to settings"
								>
									<span className="text-lg">⚙️</span>
									<span className="text-white/80 text-xs group-hover:text-white transition-colors">Settings</span>
								</button>
								<button
									onClick={handleLogout}
									className="flex items-center justify-center space-x-2 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors group"
									aria-label="Sign out"
								>
									<span className="text-lg">🚪</span>
									<span className="text-red-300 text-xs group-hover:text-red-200 transition-colors">Sign Out</span>
								</button>
							</div>

							{/* Notification Status */}
							{notificationsEnabled && (
								<div className="mt-3 flex items-center space-x-2 px-3 py-1 bg-green-500/10 rounded-lg">
									<span className="text-green-400 text-xs">🔔</span>
									<span className="text-green-300 text-xs">Notifications On</span>
								</div>
							)}
						</div>
					</div>
				</GlassCard>
			</div>
		</>
	);
}