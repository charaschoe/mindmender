"use client";
import { useMemo } from 'react';
import { getLevelProgress } from '@/lib/scoring';

interface LevelProgressProps {
	totalXP: number;
	currentLevel: number;
	xpToNextLevel: number;
	className?: string;
}

export default function LevelProgress({ totalXP, currentLevel, xpToNextLevel, className = "" }: LevelProgressProps) {
	const progress = useMemo(() =>
		getLevelProgress(totalXP, currentLevel),
		[totalXP, currentLevel]
	);

	return (
		<div className={`bg-white/10 rounded-lg p-4 ${className}`}>
			<div className="flex items-center justify-between mb-2">
				<div className="flex items-center gap-2">
					<span className="text-2xl">⭐</span>
					<span className="text-white font-bold">Level {currentLevel}</span>
				</div>
				<div className="text-white/70 text-sm">
					{progress.currentLevelXP} / {progress.nextLevelXP} XP
				</div>
			</div>

			<div className="w-full bg-white/20 rounded-full h-3 mb-2">
				<div
					className="bg-gradient-to-r from-blue-400 to-purple-500 h-3 rounded-full transition-all duration-500"
					style={{ width: `${progress.progressPercent}%` }}
				/>
			</div>

			<div className="flex justify-between text-xs text-white/60">
				<span>{progress.progressPercent}% to Level {currentLevel + 1}</span>
				<span>{xpToNextLevel - progress.currentLevelXP} XP needed</span>
			</div>
		</div>
	);
}