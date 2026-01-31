import AsyncStorage from "@react-native-async-storage/async-storage";
import { THIRTY_DAYS_MS } from "./constants";

const REVEALED_MATCHES_KEY = "revealed_matches";

interface RevealedMatch {
	id: number;
	revealedAt: number;
}

async function getRawRevealedMatches(): Promise<RevealedMatch[]> {
	try {
		const json = await AsyncStorage.getItem(REVEALED_MATCHES_KEY);
		if (json) {
			const parsed = JSON.parse(json);
			// Handle migration from old format (number[]) to new format (RevealedMatch[])
			if (Array.isArray(parsed) && parsed.length > 0) {
				if (typeof parsed[0] === "number") {
					// Old format: migrate to new format with current timestamp
					return parsed.map((id: number) => ({ id, revealedAt: Date.now() }));
				}
				return parsed as RevealedMatch[];
			}
		}
	} catch (error) {
		console.error("Failed to load revealed matches:", error);
	}
	return [];
}

function pruneOldEntries(entries: RevealedMatch[]): RevealedMatch[] {
	const cutoff = Date.now() - THIRTY_DAYS_MS;
	return entries.filter((entry) => entry.revealedAt > cutoff);
}

async function saveRawRevealedMatches(entries: RevealedMatch[]): Promise<void> {
	const pruned = pruneOldEntries(entries);
	await AsyncStorage.setItem(REVEALED_MATCHES_KEY, JSON.stringify(pruned));
}

export async function getRevealedMatches(): Promise<Set<number>> {
	const entries = await getRawRevealedMatches();
	const pruned = pruneOldEntries(entries);
	// Save pruned list if any entries were removed
	if (pruned.length !== entries.length) {
		await saveRawRevealedMatches(pruned);
	}
	return new Set(pruned.map((e) => e.id));
}

export async function saveRevealedMatch(matchId: number): Promise<void> {
	try {
		const entries = await getRawRevealedMatches();
		// Check if already exists
		if (!entries.some((e) => e.id === matchId)) {
			entries.push({ id: matchId, revealedAt: Date.now() });
		}
		await saveRawRevealedMatches(entries);
	} catch (error) {
		console.error("Failed to save revealed match:", error);
	}
}

export async function saveRevealedMatches(matchIds: Set<number>): Promise<void> {
	try {
		const entries = await getRawRevealedMatches();
		const existingIds = new Set(entries.map((e) => e.id));
		const now = Date.now();
		for (const id of matchIds) {
			if (!existingIds.has(id)) {
				entries.push({ id, revealedAt: now });
			}
		}
		await saveRawRevealedMatches(entries);
	} catch (error) {
		console.error("Failed to save revealed matches:", error);
	}
}
