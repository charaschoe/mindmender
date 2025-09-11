interface AchievementBadgeProps {
	title: string;
	description: string;
	icon: string;
	unlocked: boolean;
	progress?: number;
	maxProgress?: number;
}

export default function AchievementBadge({
	title,
	description,
	icon,
	unlocked,
	progress = 0,
	maxProgress = 1,
}: AchievementBadgeProps) {
	const progressPercentage = (progress / maxProgress) * 100;

	return (
		<div
			className={`
      p-4 rounded-xl border transition-all duration-300
      ${
			unlocked
				? "bg-yellow-500/20 border-yellow-500/30 text-yellow-300"
				: "bg-white/10 border-white/20 text-white/60"
		}
    `}
			role="img"
			aria-label={`${title} - ${unlocked ? "Unlocked" : "Locked"}`}
		>
			<div className="flex items-center space-x-3">
				<div
					className={`
          text-2xl transition-all duration-300
          ${unlocked ? "scale-110" : "grayscale"}
        `}
				>
					{icon}
				</div>
				<div className="flex-1">
					<h4 className="font-semibold text-sm">{title}</h4>
					<p className="text-xs opacity-80 mt-1">{description}</p>
					{!unlocked && maxProgress > 1 && (
						<div className="mt-2">
							<div className="w-full bg-white/20 rounded-full h-1">
								<div
									className="bg-yellow-400 h-1 rounded-full transition-all duration-500"
									style={{ width: `${progressPercentage}%` }}
								/>
							</div>
							<p className="text-xs mt-1">
								{progress}/{maxProgress}
							</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
