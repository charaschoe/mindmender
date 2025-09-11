import GlassCard from "./GlassCard";

interface GameCardProps {
	title: string;
	description: string;
	icon: string;
	href: string;
	status: "new" | "played" | "locked";
	bestScore?: number;
	onClick?: () => void;
}

export default function GameCard({
	title,
	description,
	icon,
	href,
	status,
	bestScore,
	onClick,
}: GameCardProps) {
	const statusColors = {
		new: "bg-green-500/20 text-green-300 border-green-500/30",
		played: "bg-blue-500/20 text-blue-300 border-blue-500/30",
		locked: "bg-gray-500/20 text-gray-400 border-gray-500/30",
	};

	const statusText = {
		new: "New",
		played: "Played Today",
		locked: "Locked",
	};

	const isLocked = status === "locked";

	return (
		<GlassCard
			className="p-6 hover:scale-105 transition-transform duration-300 focus-within:ring-2 focus-within:ring-white/40"
			onClick={onClick}
		>
			<a
				href={isLocked ? "#" : href}
				className="block outline-none focus:outline-none focus:ring-2 focus:ring-white/40 rounded-lg"
				aria-label={`${title} - ${description}${
					isLocked ? " (Locked)" : ""
				}`}
				aria-disabled={isLocked}
				tabIndex={isLocked ? -1 : 0}
			>
				<div className="flex items-start justify-between mb-4">
					<div className="flex items-center gap-3">
						<div className="text-3xl" aria-hidden="true">
							{icon}
						</div>
						<h3 className="text-xl font-bold text-white">
							{title}
						</h3>
					</div>
					<span
						className={`
            px-3 py-1 rounded-full text-xs font-medium border
            ${statusColors[status]}
          `}
						aria-label={`Status: ${statusText[status]}`}
					>
						{statusText[status]}
					</span>
				</div>

				<p className="text-white/80 text-sm mb-4">{description}</p>

				{bestScore && status !== "locked" && (
					<div className="text-white/60 text-sm">
						Best Score:{" "}
						<span className="font-semibold text-white">
							{bestScore}
						</span>
					</div>
				)}

				<div className="mt-4 flex items-center text-white/90 text-sm">
					<span
						className={`px-3 py-2 rounded-lg transition-colors ${
							isLocked
								? "bg-gray-500/20 text-gray-400 cursor-not-allowed"
								: "bg-white/20 hover:bg-white/30"
						}`}
					>
						{isLocked ? "Locked" : "Play Now"}
					</span>
					{!isLocked && (
						<span className="ml-2" aria-hidden="true">
							→
						</span>
					)}
				</div>
			</a>
		</GlassCard>
	);
}
