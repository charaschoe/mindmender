import GlassCard from "@/components/GlassCard";

export default function Home() {
	return (
		<main className="min-h-screen flex items-center justify-center p-6">
			<GlassCard className="max-w-2xl p-8 text-center">
				<div className="space-y-6">
					<div className="text-6xl mb-4">🧠</div>
					<h1 className="text-5xl font-bold text-white">
						MindMender
					</h1>
					<p className="text-xl text-white/80">
						Daily brain games for memory and concentration
					</p>
					<p className="text-white/60">
						Train your mind with scientifically designed exercises
						that improve focus, memory, and cognitive function.
					</p>
					<div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
						<a
							className="px-8 py-4 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-colors font-semibold text-lg"
							href="/signup"
						>
							Get Started
						</a>
						<a
							className="px-8 py-4 border border-white/30 text-white rounded-xl hover:bg-white/10 transition-colors font-semibold text-lg"
							href="/signin"
						>
							I Have an Account
						</a>
					</div>
				</div>
			</GlassCard>
		</main>
	);
}
