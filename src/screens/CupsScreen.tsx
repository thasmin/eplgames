import { useCallback, useEffect, useState } from "react";
import { RefreshControl, SectionList, StyleSheet, Text, View } from "react-native";
import {
	getChampionsLeagueMatches,
	getEFLCupMatches,
	getEuropaLeagueMatches,
	getFACupMatches,
} from "../api/footballData";
import { EmptyState, ErrorState, LoadingState } from "../components/LoadingState";
import { MatchCard } from "../components/MatchCard";
import { RevealToggle } from "../components/RevealToggle";
import { colors } from "../theme/colors";
import { EPL_TEAM_IDS, type Match } from "../types";
import { getRevealedMatches, saveRevealedMatch, saveRevealedMatches } from "../utils/storage";

interface CompetitionSection {
	title: string;
	code: string;
	data: Match[];
}

function isEplTeamMatch(match: Match): boolean {
	return EPL_TEAM_IDS.has(match.homeTeam.id) || EPL_TEAM_IDS.has(match.awayTeam.id);
}

function filterRecentAndUpcoming(matches: Match[]): Match[] {
	const now = new Date();
	const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
	const twoWeeksAhead = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

	return matches.filter((match) => {
		const matchDate = new Date(match.utcDate);
		return matchDate >= oneWeekAgo && matchDate <= twoWeeksAhead;
	});
}

export function CupsScreen() {
	const [sections, setSections] = useState<CompetitionSection[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [refreshing, setRefreshing] = useState(false);
	const [revealedMatches, setRevealedMatches] = useState<Set<number>>(new Set());

	const fetchData = useCallback(async () => {
		try {
			setError(null);

			const results = await Promise.allSettled([
				getChampionsLeagueMatches(),
				getEuropaLeagueMatches(),
				getFACupMatches(),
				getEFLCupMatches(),
			]);

			const competitions = [
				{ title: "Champions League", code: "CL" },
				{ title: "Europa League", code: "EL" },
				{ title: "FA Cup", code: "FAC" },
				{ title: "EFL Cup", code: "FLC" },
			];

			const newSections: CompetitionSection[] = [];

			results.forEach((result, index) => {
				if (result.status === "fulfilled") {
					const eplMatches = result.value.matches.filter(isEplTeamMatch);
					const recentMatches = filterRecentAndUpcoming(eplMatches);

					if (recentMatches.length > 0) {
						const sortedMatches = recentMatches.sort(
							(a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime(),
						);

						newSections.push({
							title: competitions[index].title,
							code: competitions[index].code,
							data: sortedMatches,
						});
					}
				}
			});

			setSections(newSections);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load cup matches");
		} finally {
			setLoading(false);
			setRefreshing(false);
		}
	}, []);

	useEffect(() => {
		fetchData();
		getRevealedMatches().then(setRevealedMatches);
	}, [fetchData]);

	const handleRefresh = useCallback(() => {
		setRefreshing(true);
		fetchData();
	}, [fetchData]);

	const handleReveal = useCallback((matchId: number) => {
		setRevealedMatches((prev) => new Set(prev).add(matchId));
		saveRevealedMatch(matchId);
	}, []);

	const allMatches = sections.flatMap((s) => s.data);
	const allRevealed = allMatches.length > 0 && allMatches.every((m) => revealedMatches.has(m.id));

	const handleToggleAll = useCallback(() => {
		if (!allRevealed) {
			const allIds = new Set(allMatches.map((m) => m.id));
			setRevealedMatches((prev) => new Set([...prev, ...allIds]));
			saveRevealedMatches(allIds);
		}
	}, [allMatches, allRevealed]);

	const handleMatchUpdate = useCallback((updatedMatch: Match) => {
		setSections((prev) =>
			prev.map((section) => ({
				...section,
				data: section.data.map((m) => (m.id === updatedMatch.id ? updatedMatch : m)),
			})),
		);
	}, []);

	if (loading) {
		return <LoadingState message="Loading cup matches..." />;
	}

	if (error) {
		return <ErrorState message={error} onRetry={fetchData} />;
	}

	if (sections.length === 0) {
		return <EmptyState message="No cup matches with EPL teams" />;
	}

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.title}>Cup Competitions</Text>
				<RevealToggle allRevealed={allRevealed} onToggle={handleToggleAll} />
			</View>

			<SectionList
				sections={sections}
				keyExtractor={(item) => `match-${item.id}`}
				renderSectionHeader={({ section }) => (
					<View style={styles.sectionHeader}>
						<Text style={styles.sectionTitle}>{section.title}</Text>
					</View>
				)}
				renderItem={({ item }) => (
					<MatchCard
						match={item}
						isRevealed={revealedMatches.has(item.id)}
						onReveal={() => handleReveal(item.id)}
						onMatchUpdate={handleMatchUpdate}
						showDate
					/>
				)}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={handleRefresh}
						tintColor={colors.secondary}
					/>
				}
				contentContainerStyle={styles.list}
				stickySectionHeadersEnabled={false}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingHorizontal: 16,
		paddingVertical: 16,
		borderBottomWidth: 1,
		borderBottomColor: colors.divider,
	},
	title: {
		color: colors.textPrimary,
		fontSize: 20,
		fontWeight: "700",
	},
	sectionHeader: {
		backgroundColor: colors.surfaceLight,
		paddingHorizontal: 16,
		paddingVertical: 12,
		marginTop: 8,
	},
	sectionTitle: {
		color: colors.secondary,
		fontSize: 14,
		fontWeight: "700",
		textTransform: "uppercase",
	},
	list: {
		paddingBottom: 16,
	},
});
