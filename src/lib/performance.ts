// Performance monitoring utilities based on Next.js best practices
import { SecureStorage } from './encryption';

interface PerformanceMetrics {
	componentLoadStart: number;
	componentLoadTimes: number;
	componentLoadCount: number;
}

let performanceMetrics: PerformanceMetrics = {
	componentLoadStart: 0,
	componentLoadTimes: 0,
	componentLoadCount: 0,
};

// Track component load performance
export function trackComponentLoad(componentName: string) {
	if (typeof window === "undefined") return;

	const startTime = performance.now();

	if (performanceMetrics.componentLoadStart === 0) {
		performanceMetrics.componentLoadStart = startTime;
	}

	performanceMetrics.componentLoadCount += 1;

	return () => {
		const endTime = performance.now();
		performanceMetrics.componentLoadTimes += endTime - startTime;

		// Log performance data in development
		if (process.env.NODE_ENV === "development") {
			console.log(`${componentName} loaded in ${endTime - startTime}ms`);
		}
	};
}

// Get current performance metrics
export function getPerformanceMetrics(): PerformanceMetrics {
	return { ...performanceMetrics };
}

// Reset performance metrics
export function resetPerformanceMetrics() {
	performanceMetrics = {
		componentLoadStart: 0,
		componentLoadTimes: 0,
		componentLoadCount: 0,
	};
}

// Track page navigation performance
export function trackPageNavigation(pageName: string) {
	if (typeof window === "undefined") return;

	const startTime = performance.now();

	return () => {
		const endTime = performance.now();
		const duration = endTime - startTime;

		// Log navigation performance
		if (process.env.NODE_ENV === "development") {
			console.log(`Navigation to ${pageName} took ${duration}ms`);
		}

		// You could send this to analytics here
		if (
			typeof window !== "undefined" &&
			(window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
		) {
			(window as unknown as { gtag: (...args: unknown[]) => void }).gtag(
				"event",
				"page_navigation",
				{
					page_name: pageName,
					navigation_time: duration,
				}
			);
		}
	};
}

// Track game performance with secure storage
export function trackGamePerformance(gameName: string, action: string) {
	if (typeof window === "undefined") return;

	const startTime = performance.now();

	return async (score?: number) => {
		const endTime = performance.now();
		const duration = endTime - startTime;

		const metrics = {
			game: gameName,
			action,
			duration,
			score,
			timestamp: new Date().toISOString(),
		};

		// Log game performance
		if (process.env.NODE_ENV === "development") {
			console.log(`Game ${action} performance:`, metrics);
		}

		// Store securely using encrypted localStorage
		try {
			const secureStorage = await SecureStorage.getInstance();
			const existingData = await secureStorage.getItem("gamePerformance") || "[]";
			const performanceData = JSON.parse(existingData);
			performanceData.push(metrics);

			// Keep only last 100 entries
			if (performanceData.length > 100) {
				performanceData.splice(0, performanceData.length - 100);
			}

			await secureStorage.setItem(
				"gamePerformance",
				JSON.stringify(performanceData)
			);
		} catch (error) {
			console.error("Failed to store performance data securely:", error);
			// Fallback to regular localStorage if encryption fails
			try {
				const existingData = localStorage.getItem("gamePerformance") || "[]";
				const performanceData = JSON.parse(existingData);
				performanceData.push(metrics);

				if (performanceData.length > 100) {
					performanceData.splice(0, performanceData.length - 100);
				}

				localStorage.setItem(
					"gamePerformance",
					JSON.stringify(performanceData)
				);
			} catch (fallbackError) {
				console.error("Fallback storage also failed:", fallbackError);
			}
		}
	};
}

// Get game performance data with secure retrieval
export async function getGamePerformanceData() {
	if (typeof window === "undefined") return [];

	try {
		const secureStorage = await SecureStorage.getInstance();
		const data = await secureStorage.getItem("gamePerformance");
		return data ? JSON.parse(data) : [];
	} catch (error) {
		console.error("Failed to retrieve secure performance data:", error);
		// Fallback to regular localStorage
		try {
			const data = localStorage.getItem("gamePerformance");
			return data ? JSON.parse(data) : [];
		} catch (fallbackError) {
			console.error("Fallback retrieval also failed:", fallbackError);
			return [];
		}
	}
}

// Monitor Time to Interactive (TTI)
export function monitorTimeToInteractive() {
	if (typeof window === "undefined") return;

	const observer = new PerformanceObserver((list) => {
		for (const entry of list.getEntries()) {
			if (entry instanceof PerformanceNavigationTiming) {
				const tti = entry.loadEventEnd - entry.fetchStart;

				if (process.env.NODE_ENV === "development") {
					console.log("Time to Interactive:", tti, "ms");
				}

				// Send to analytics
				if (
					(
						window as unknown as {
							gtag?: (...args: unknown[]) => void;
						}
					).gtag
				) {
					(
						window as unknown as {
							gtag: (...args: unknown[]) => void;
						}
					).gtag("event", "timing_complete", {
						name: "tti",
						value: Math.round(tti),
					});
				}
			}
		}
	});

	observer.observe({ entryTypes: ["navigation"] });

	return () => observer.disconnect();
}
