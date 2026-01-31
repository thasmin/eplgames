export interface Team {
	id: number;
	name: string;
	shortName: string;
	tla: string;
	crest: string;
}

export interface Score {
	home: number | null;
	away: number | null;
}

export interface Match {
	id: number;
	utcDate: string;
	status:
		| "SCHEDULED"
		| "TIMED"
		| "IN_PLAY"
		| "PAUSED"
		| "FINISHED"
		| "SUSPENDED"
		| "POSTPONED"
		| "CANCELLED";
	matchday: number | null;
	stage: string | null;
	homeTeam: Team;
	awayTeam: Team;
	score: {
		fullTime: Score;
		halfTime: Score;
	};
	competition: {
		id: number;
		name: string;
		code: string;
		emblem: string;
	};
}

export interface Standing {
	position: number;
	team: Team;
	playedGames: number;
	won: number;
	draw: number;
	lost: number;
	goalsFor: number;
	goalsAgainst: number;
	goalDifference: number;
	points: number;
}

export interface MatchesResponse {
	matches: Match[];
	competition: {
		id: number;
		name: string;
		code: string;
	};
}

export interface StandingsResponse {
	standings: Array<{
		stage: string;
		type: string;
		table: Standing[];
	}>;
}

// EPL team IDs from football-data.org
export const EPL_TEAM_IDS = new Set([
	57, // Arsenal
	58, // Aston Villa
	402, // Brentford
	397, // Brighton
	328, // Burnley
	61, // Chelsea
	354, // Crystal Palace
	62, // Everton
	63, // Fulham
	341, // Leeds (may be relegated)
	64, // Liverpool
	65, // Manchester City
	66, // Manchester United
	67, // Newcastle
	68, // Norwich (may be relegated)
	351, // Nottingham Forest
	356, // Sheffield United
	340, // Southampton
	73, // Tottenham
	563, // West Ham
	76, // Wolverhampton
	389, // Luton Town
	1044, // AFC Bournemouth
	349, // Ipswich Town
	338, // Leicester City
]);
