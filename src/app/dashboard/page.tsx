import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";

export default async function DashboardPage() {
	const supabase = await getServerSupabase();
	const {
		data: { user },
	} = await supabase.auth.getUser();

	if (!user) {
		redirect("/signin");
	}

	return (
		<main className="max-w-2xl mx-auto p-6 space-y-6">
			<header className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-semibold">MindMender</h1>
					<p className="text-sm text-gray-500">
						Daily brain games to boost memory and focus.
					</p>
				</div>
				<form
					action={async () => {
						"use server";
						const supabase = await getServerSupabase();
						await supabase.auth.signOut();
						redirect("/");
					}}
				>
					<button className="border px-3 py-1.5 rounded">
						Sign out
					</button>
				</form>
			</header>

			<section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<a
					className="border rounded p-4 hover:bg-gray-50"
					href="/games/memory-match"
				>
					<h2 className="font-medium">Memory Match</h2>
					<p className="text-sm text-gray-500">
						Flip and match pairs
					</p>
				</a>
				<a
					className="border rounded p-4 hover:bg-gray-50"
					href="/games/sequence-recall"
				>
					<h2 className="font-medium">Sequence Recall</h2>
					<p className="text-sm text-gray-500">
						Remember growing sequences
					</p>
				</a>
				<a
					className="border rounded p-4 hover:bg-gray-50"
					href="/games/attention-grid"
				>
					<h2 className="font-medium">Attention Grid</h2>
					<p className="text-sm text-gray-500">
						Spot the odd one out
					</p>
				</a>
			</section>
		</main>
	);
}
