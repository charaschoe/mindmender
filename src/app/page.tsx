export default function Home() {
	return (
		<main className="min-h-screen flex items-center justify-center p-6">
			<div className="max-w-xl text-center space-y-4">
				<h1 className="text-3xl font-semibold">MindMender</h1>
				<p className="text-gray-600">
					Daily brain games for memory and concentration.
				</p>
				<div className="flex gap-3 justify-center">
					<a className="border px-4 py-2 rounded" href="/signup">
						Get started
					</a>
					<a className="underline" href="/signin">
						I have an account
					</a>
				</div>
			</div>
		</main>
	);
}
