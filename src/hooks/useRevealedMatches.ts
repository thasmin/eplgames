import { useCallback, useEffect, useState } from "react";
import type { Match } from "../types";
import { getRevealedMatches, saveRevealedMatch, saveRevealedMatches } from "../utils/storage";

export function useRevealedMatches(matches: Match[]) {
	const [revealedMatches, setRevealedMatches] = useState<Set<number>>(new Set());

	useEffect(() => {
		getRevealedMatches().then(setRevealedMatches);
	}, []);

	const handleReveal = useCallback((matchId: number) => {
		setRevealedMatches((prev) => new Set(prev).add(matchId));
		saveRevealedMatch(matchId);
	}, []);

	const allRevealed = matches.length > 0 && matches.every((m) => revealedMatches.has(m.id));

	const handleRevealAll = useCallback(() => {
		if (!allRevealed) {
			const allIds = new Set(matches.map((m) => m.id));
			setRevealedMatches((prev) => new Set([...prev, ...allIds]));
			saveRevealedMatches(allIds);
		}
	}, [matches, allRevealed]);

	const isRevealed = useCallback(
		(matchId: number) => revealedMatches.has(matchId),
		[revealedMatches],
	);

	return {
		revealedMatches,
		isRevealed,
		handleReveal,
		handleRevealAll,
		allRevealed,
	};
}
