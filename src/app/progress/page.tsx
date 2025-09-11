export const dynamic = "force-dynamic";
import GlassCard from "@/components/GlassCard";

export default function ProgressPage() {
	return (
		<div className="min-h-screen p-6">
			<GlassCard className="max-w-4xl mx-auto p-6">
				<h1 className="text-3xl font-bold text-white mb-4">Progress</h1>
				<p className="text-white/70 mb-6">Your training history and improvement over time.</p>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<GlassCard className="p-4">
						<h2 className="text-white font-semibold mb-2">Recent Scores</h2>
						<p className="text-white/60 text-sm">Coming soon: charts of your latest results.</p>
					</GlassCard>
					<GlassCard className="p-4">
						<h2 className="text-white font-semibold mb-2">Areas for Growth</h2>
						<p className="text-white/60 text-sm">Personalized tips based on gameplay.</p>
					</GlassCard>
				</div>
			</GlassCard>
		</div>
	);
}


