"use client";
import { useState } from "react";

interface AvatarSelectorProps {
	selectedAvatar: string;
	onAvatarChange: (avatar: string) => void;
	className?: string;
}

const AVATAR_OPTIONS = [
	"👤", "🧠", "🎯", "🔢", "🧩", "🎮", "🏆", "⚡", "🌟", "💡",
	"🚀", "🎨", "🎪", "🎭", "🎪", "🦄", "🐉", "🦊", "🐺", "🦁",
	"🐯", "🐱", "🐶", "🐵", "🐸", "🐢", "🐍", "🦋", "🐝", "🐞",
	"🌸", "🌺", "🌻", "🌹", "🌷", "🌼", "🌻", "🌺", "🌸", "🌺"
];

export default function AvatarSelector({ selectedAvatar, onAvatarChange, className = "" }: AvatarSelectorProps) {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className={`relative ${className}`}>
			<button
				onClick={() => setIsOpen(!isOpen)}
				className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl hover:bg-white/30 transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
				aria-label="Change avatar"
			>
				{selectedAvatar}
			</button>

			{isOpen && (
				<div className="absolute top-full left-0 mt-2 w-64 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 p-4 z-50">
					<div className="grid grid-cols-6 gap-2">
						{AVATAR_OPTIONS.map((avatar) => (
							<button
								key={avatar}
								onClick={() => {
									onAvatarChange(avatar);
									setIsOpen(false);
								}}
								className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg hover:bg-white/20 transition-colors ${
									selectedAvatar === avatar ? 'bg-blue-500/50 ring-2 ring-blue-400' : ''
								}`}
								aria-label={`Select ${avatar} avatar`}
							>
								{avatar}
							</button>
						))}
					</div>
					<button
						onClick={() => setIsOpen(false)}
						className="w-full mt-3 px-3 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors text-sm"
					>
						Close
					</button>
				</div>
			)}
		</div>
	);
}