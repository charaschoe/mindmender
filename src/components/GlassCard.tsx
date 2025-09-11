import { ReactNode } from "react";

interface GlassCardProps {
	children: ReactNode;
	className?: string;
	onClick?: () => void;
}

export default function GlassCard({
	children,
	className = "",
	onClick,
}: GlassCardProps) {
	return (
		<div
			className={`
        backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl shadow-xl
        hover:bg-white/20 hover:shadow-2xl transition-all duration-300
        ${onClick ? "cursor-pointer" : ""}
        ${className}
      `}
			onClick={onClick}
		>
			{children}
		</div>
	);
}
