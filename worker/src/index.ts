interface Env {
	FOOTBALL_DATA_API_KEY: string;
}

const FOOTBALL_DATA_BASE = "https://api.football-data.org/v4";

// Cache durations in seconds
const CACHE_TTL = {
	standings: 300, // 5 minutes - standings don't change often
	matches: 60, // 1 minute - for live score updates
	default: 120, // 2 minutes
};

function getCacheTTL(path: string): number {
	if (path.includes("/standings")) {
		return CACHE_TTL.standings;
	}
	if (path.includes("/matches")) {
		return CACHE_TTL.matches;
	}
	return CACHE_TTL.default;
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);

		// Health check endpoint
		if (url.pathname === "/" || url.pathname === "/health") {
			return new Response(JSON.stringify({ status: "ok" }), {
				headers: { "Content-Type": "application/json" },
			});
		}

		// Only allow GET requests
		if (request.method !== "GET") {
			return new Response(JSON.stringify({ error: "Method not allowed" }), {
				status: 405,
				headers: { "Content-Type": "application/json" },
			});
		}

		// Check for API key configuration
		if (!env.FOOTBALL_DATA_API_KEY) {
			return new Response(
				JSON.stringify({ error: "API key not configured" }),
				{
					status: 500,
					headers: { "Content-Type": "application/json" },
				},
			);
		}

		// Build the upstream URL
		const upstreamUrl = `${FOOTBALL_DATA_BASE}${url.pathname}${url.search}`;

		// Try to get from cache first
		const cache = caches.default;
		const cacheKey = new Request(upstreamUrl, request);
		let response = await cache.match(cacheKey);

		if (response) {
			// Return cached response with indicator header
			const cachedResponse = new Response(response.body, response);
			cachedResponse.headers.set("X-Cache", "HIT");
			return cachedResponse;
		}

		// Fetch from upstream API
		try {
			const upstreamResponse = await fetch(upstreamUrl, {
				headers: {
					"X-Auth-Token": env.FOOTBALL_DATA_API_KEY,
					"Accept": "application/json",
				},
			});

			if (!upstreamResponse.ok) {
				// Don't cache errors - pass through the upstream error message
				const errorBody = await upstreamResponse.text();
				return new Response(errorBody, {
					status: upstreamResponse.status,
					headers: { "Content-Type": "application/json" },
				});
			}

			// Clone the response for caching
			const responseBody = await upstreamResponse.text();
			const ttl = getCacheTTL(url.pathname);

			response = new Response(responseBody, {
				status: 200,
				headers: {
					"Content-Type": "application/json",
					"Cache-Control": `public, max-age=${ttl}`,
					"X-Cache": "MISS",
				},
			});

			// Store in cache (don't await - do it in the background)
			const responseToCache = new Response(responseBody, {
				status: 200,
				headers: {
					"Content-Type": "application/json",
					"Cache-Control": `public, max-age=${ttl}`,
				},
			});
			await cache.put(cacheKey, responseToCache);

			return response;
		} catch (error) {
			return new Response(
				JSON.stringify({
					error: "Failed to fetch from upstream",
					message: error instanceof Error ? error.message : "Unknown error",
				}),
				{
					status: 502,
					headers: { "Content-Type": "application/json" },
				},
			);
		}
	},
};
