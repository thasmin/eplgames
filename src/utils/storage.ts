import AsyncStorage from "@react-native-async-storage/async-storage";

const REVEALED_MATCHES_KEY = "revealed_matches";

export async function getRevealedMatches(): Promise<Set<number>> {
	try {
		const json = await AsyncStorage.getItem(REVEALED_MATCHES_KEY);
		if (json) {
			const ids: number[] = JSON.parse(json);
			return new Set(ids);
		}
	} catch (error) {
		console.error("Failed to load revealed matches:", error);
	}
	return new Set();
}

export async function saveRevealedMatch(matchId: number): Promise<void> {
	try {
		const current = await getRevealedMatches();
		current.add(matchId);
		await AsyncStorage.setItem(REVEALED_MATCHES_KEY, JSON.stringify([...current]));
	} catch (error) {
		console.error("Failed to save revealed match:", error);
	}
}

export async function saveRevealedMatches(matchIds: Set<number>): Promise<void> {
	try {
		const current = await getRevealedMatches();
		for (const id of matchIds) {
			current.add(id);
		}
		await AsyncStorage.setItem(REVEALED_MATCHES_KEY, JSON.stringify([...current]));
	} catch (error) {
		console.error("Failed to save revealed matches:", error);
	}
}
