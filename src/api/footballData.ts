import Config from "react-native-config";
import type { Match, MatchesResponse, StandingsResponse } from "../types";
import { SIXTY_DAYS_MS, TEN_DAYS_MS, THIRTY_DAYS_MS } from "../utils/constants";

const API_KEY = Config.FOOTBALL_DATA_API_KEY;
const BASE_URL = "https://api.football-data.org/v4";

if (!API_KEY) {
	console.warn("FOOTBALL_DATA_API_KEY is not set. Copy .env.example to .env and add your API key.");
}

const headers = {
	"X-Auth-Token": API_KEY,
};

async function fetchApi<T>(endpoint: string): Promise<T> {
	const response = await fetch(`${BASE_URL}${endpoint}`, { headers });

	if (!response.ok) {
		throw new Error(`API Error: ${response.status} ${response.statusText}`);
	}

	return response.json();
}

export async function getMatchweekMatches(matchday?: number): Promise<MatchesResponse> {
	if (matchday) {
		return fetchApi<MatchesResponse>(`/competitions/PL/matches?matchday=${matchday}`);
	}

	// Fetch recent and upcoming matches to find the current matchweek
	// Using a 10-day lookback captures the full matchweek even if some games played earlier
	const now = new Date();
	const tenDaysAgo = new Date(now.getTime() - TEN_DAYS_MS);
	const nextMonth = new Date(now.getTime() + THIRTY_DAYS_MS);
	const dateFrom = tenDaysAgo.toISOString().split("T")[0];
	const dateTo = nextMonth.toISOString().split("T")[0];

	const response = await fetchApi<MatchesResponse>(
		`/competitions/PL/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`,
	);

	if (response.matches.length > 0) {
		// Find the earliest matchweek that still has upcoming/live games
		const now = Date.now();
		const matchweeksWithUpcoming = new Set(
			response.matches
				.filter((m) => m.status !== "FINISHED" && m.matchday !== null)
				.map((m) => m.matchday as number),
		);

		// If there are upcoming matches, use the earliest matchweek with upcoming games
		// Otherwise fall back to the most recent matchweek
		const targetMatchday = matchweeksWithUpcoming.size > 0
			? Math.min(...matchweeksWithUpcoming)
			: Math.max(...response.matches.map((m) => m.matchday).filter((md): md is number => md !== null));

		// Filter to just matches from the target matchday
		return {
			...response,
			matches: response.matches.filter((m) => m.matchday === targetMatchday),
		};
	}

	return response;
}

export async function getNextMatchweekMatches(): Promise<MatchesResponse> {
	// Fetch upcoming matches for the next two months to ensure we capture the next matchweek
	const now = new Date();
	const twoMonthsAhead = new Date(now.getTime() + SIXTY_DAYS_MS);
	const dateFrom = now.toISOString().split("T")[0];
	const dateTo = twoMonthsAhead.toISOString().split("T")[0];

	const response = await fetchApi<MatchesResponse>(
		`/competitions/PL/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`,
	);

	if (response.matches.length > 0) {
		const matchdays = [
			...new Set(response.matches.map((m) => m.matchday).filter((md): md is number => md !== null)),
		];
		matchdays.sort((a, b) => a - b);

		// Get the second matchweek (next one after current)
		const nextMatchday = matchdays.length > 1 ? matchdays[1] : matchdays[0];

		// Filter to just matches from the next matchday (no second API call needed)
		return {
			...response,
			matches: response.matches.filter((m) => m.matchday === nextMatchday),
		};
	}

	return response;
}

export async function getChampionsLeagueMatches(): Promise<MatchesResponse> {
	return fetchApi<MatchesResponse>(
		"/competitions/CL/matches?status=SCHEDULED,LIVE,IN_PLAY,PAUSED,FINISHED",
	);
}

export async function getEuropaLeagueMatches(): Promise<MatchesResponse> {
	return fetchApi<MatchesResponse>(
		"/competitions/EL/matches?status=SCHEDULED,LIVE,IN_PLAY,PAUSED,FINISHED",
	);
}

export async function getFACupMatches(): Promise<MatchesResponse> {
	return fetchApi<MatchesResponse>(
		"/competitions/FAC/matches?status=SCHEDULED,LIVE,IN_PLAY,PAUSED,FINISHED",
	);
}

export async function getEFLCupMatches(): Promise<MatchesResponse> {
	return fetchApi<MatchesResponse>(
		"/competitions/FLC/matches?status=SCHEDULED,LIVE,IN_PLAY,PAUSED,FINISHED",
	);
}

export async function getStandings(): Promise<StandingsResponse> {
	return fetchApi<StandingsResponse>("/competitions/PL/standings");
}

export async function getMatch(matchId: number): Promise<Match> {
	return fetchApi<Match>(`/matches/${matchId}`);
}
