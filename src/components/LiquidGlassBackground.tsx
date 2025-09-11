"use client";
import { useEffect, useRef } from "react";

export default function LiquidGlassBackground() {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let animationId: number;
		let time = 0;

		const resizeCanvas = () => {
			canvas.width = window.innerWidth;
			canvas.height = window.innerHeight;
		};

		const draw = () => {
			time += 0.01;
			ctx.clearRect(0, 0, canvas.width, canvas.height);

			// Create gradient background
			const gradient = ctx.createLinearGradient(
				0,
				0,
				canvas.width,
				canvas.height
			);
			gradient.addColorStop(0, "rgba(99, 102, 241, 0.1)");
			gradient.addColorStop(0.5, "rgba(168, 85, 247, 0.1)");
			gradient.addColorStop(1, "rgba(236, 72, 153, 0.1)");

			ctx.fillStyle = gradient;
			ctx.fillRect(0, 0, canvas.width, canvas.height);

			// Draw floating orbs
			for (let i = 0; i < 5; i++) {
				const x = (canvas.width / 5) * i + Math.sin(time + i) * 50;
				const y = canvas.height / 3 + Math.cos(time * 0.7 + i) * 30;
				const radius = 80 + Math.sin(time * 0.5 + i) * 20;

				const orbGradient = ctx.createRadialGradient(
					x,
					y,
					0,
					x,
					y,
					radius
				);
				orbGradient.addColorStop(
					0,
					`rgba(255, 255, 255, ${0.1 + Math.sin(time + i) * 0.05})`
				);
				orbGradient.addColorStop(1, "rgba(255, 255, 255, 0)");

				ctx.fillStyle = orbGradient;
				ctx.beginPath();
				ctx.arc(x, y, radius, 0, Math.PI * 2);
				ctx.fill();
			}

			animationId = requestAnimationFrame(draw);
		};

		resizeCanvas();
		draw();

		window.addEventListener("resize", resizeCanvas);

		return () => {
			window.removeEventListener("resize", resizeCanvas);
			cancelAnimationFrame(animationId);
		};
	}, []);

	return (
		<canvas
			ref={canvasRef}
			className="fixed inset-0 -z-10"
			style={{
				background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
			}}
		/>
	);
}
