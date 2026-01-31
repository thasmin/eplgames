import type { MatchesResponse, StandingsResponse } from "../types";

// Replace with your API key from https://www.football-data.org/
const API_KEY = "c7085eec5dcd40b69d4b4f979cbfd1cb";
const BASE_URL = "https://api.football-data.org/v4";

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

export async function getMatchweekMatches(): Promise<MatchesResponse> {
	return fetchApi<MatchesResponse>(
		"/competitions/PL/matches?status=SCHEDULED,LIVE,IN_PLAY,PAUSED,FINISHED&matchday=CURRENT",
	);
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
		"/competitions/ELC/matches?status=SCHEDULED,LIVE,IN_PLAY,PAUSED,FINISHED",
	);
}

export async function getStandings(): Promise<StandingsResponse> {
	return fetchApi<StandingsResponse>("/competitions/PL/standings");
}
