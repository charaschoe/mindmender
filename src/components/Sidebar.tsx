"use client";
import { useEffect, useRef } from "react";
import GlassCard from "./GlassCard";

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

	const menuItems = [
		{ name: "Dashboard", href: "/dashboard", icon: "🏠" },
		{ name: "Memory Match", href: "/games/memory-match", icon: "🧠" },
		{ name: "Sequence Recall", href: "/games/sequence-recall", icon: "🔢" },
		{ name: "Attention Grid", href: "/games/attention-grid", icon: "🎯" },
		{ name: "Progress", href: "/progress", icon: "📊" },
		{ name: "Leaderboard", href: "/leaderboard", icon: "🏆" },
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
          lg:translate-x-0 lg:static lg:z-auto
        `}
				role="navigation"
				aria-label="Main navigation"
			>
				<GlassCard className="h-full p-6">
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

					<nav className="space-y-2" role="menubar">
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

					<div className="mt-8 pt-6 border-t border-white/20">
						<div className="text-center">
							<div className="w-16 h-16 bg-white/20 rounded-full mx-auto mb-3 flex items-center justify-center">
								<span className="text-2xl" aria-hidden="true">
									👤
								</span>
							</div>
							<p className="text-white/70 text-sm">
								User Profile
							</p>
						</div>
					</div>
				</GlassCard>
			</div>
		</>
	);
}
