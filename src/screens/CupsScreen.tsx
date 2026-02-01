import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshControl, SectionList, StyleSheet, Text, View } from "react-native";
import {
	getChampionsLeagueMatches,
	getEuropaLeagueMatches,
	getFACupMatches,
} from "../api/footballData";
import { EmptyState, ErrorState, LoadingState } from "../components/LoadingState";
import { MatchCard } from "../components/MatchCard";
import { RevealToggle } from "../components/RevealToggle";
import { useRevealedMatches } from "../hooks/useRevealedMatches";
import { colors } from "../theme/colors";
import { EPL_TEAM_IDS, type Match } from "../types";
import { ONE_WEEK_MS, TWO_WEEKS_MS } from "../utils/constants";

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
	const oneWeekAgo = new Date(now.getTime() - ONE_WEEK_MS);
	const twoWeeksAhead = new Date(now.getTime() + TWO_WEEKS_MS);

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

	const allMatches = useMemo(() => sections.flatMap((s) => s.data), [sections]);
	const { isRevealed, handleReveal, handleRevealAll, allRevealed } = useRevealedMatches(allMatches);

	const fetchData = useCallback(async () => {
		try {
			setError(null);

			const results = await Promise.allSettled([
				getChampionsLeagueMatches(),
				getEuropaLeagueMatches(),
				getFACupMatches(),
			]);

			const competitions = [
				{ title: "Champions League", code: "CL" },
				{ title: "Europa League", code: "EL" },
				{ title: "FA Cup", code: "FAC" },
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
	}, [fetchData]);

	const handleRefresh = useCallback(() => {
		setRefreshing(true);
		fetchData();
	}, [fetchData]);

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
				<RevealToggle allRevealed={allRevealed} onToggle={handleRevealAll} />
			</View>

			<SectionList
				sections={sections}
				keyExtractor={(item) => `match-${item.id}`}
				ListHeaderComponent={
					<View style={styles.notice}>
						<Text style={styles.noticeText}>
							Carabao Cup games are not available due to API limitations.
						</Text>
					</View>
				}
				renderSectionHeader={({ section }) => (
					<View style={styles.sectionHeader}>
						<Text style={styles.sectionTitle}>{section.title}</Text>
					</View>
				)}
				renderItem={({ item }) => (
					<MatchCard
						match={item}
						isRevealed={isRevealed(item.id)}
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
	notice: {
		backgroundColor: colors.surfaceLight,
		paddingHorizontal: 16,
		paddingVertical: 10,
		borderBottomWidth: 1,
		borderBottomColor: colors.divider,
	},
	noticeText: {
		color: colors.textSecondary,
		fontSize: 13,
		fontStyle: "italic",
	},
});
