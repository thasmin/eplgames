import Config from "react-native-config";
import type { Match, MatchesResponse, StandingsResponse } from "../types";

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

	// Fetch upcoming matches to find the current matchweek
	const now = new Date();
	const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
	const dateFrom = now.toISOString().split("T")[0];
	const dateTo = nextMonth.toISOString().split("T")[0];

	const response = await fetchApi<MatchesResponse>(
		`/competitions/PL/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`,
	);

	// Find the earliest matchweek with scheduled/upcoming games
	if (response.matches.length > 0) {
		const currentMatchday = Math.min(
			...response.matches.map((m) => m.matchday).filter((md): md is number => md !== null),
		);
		// Re-fetch all matches for that specific matchweek (including any already played)
		return fetchApi<MatchesResponse>(`/competitions/PL/matches?matchday=${currentMatchday}`);
	}

	return response;
}

export async function getNextMatchweekMatches(): Promise<MatchesResponse> {
	// First get the current matchweek
	const now = new Date();
	const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
	const dateFrom = now.toISOString().split("T")[0];
	const dateTo = nextMonth.toISOString().split("T")[0];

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
		return fetchApi<MatchesResponse>(`/competitions/PL/matches?matchday=${nextMatchday}`);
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
