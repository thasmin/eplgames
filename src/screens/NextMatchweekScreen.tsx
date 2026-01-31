import { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { getNextMatchweekMatches } from "../api/footballData";
import { EmptyState, ErrorState, LoadingState } from "../components/LoadingState";
import { MatchCard, MatchDateHeader } from "../components/MatchCard";
import { RevealToggle } from "../components/RevealToggle";
import { useRevealedMatches } from "../hooks/useRevealedMatches";
import { colors } from "../theme/colors";
import type { Match } from "../types";

type GroupedMatch =
	| { type: "header"; date: string; key: string }
	| { type: "match"; match: Match; key: string };

function groupMatchesByDate(matches: Match[]): GroupedMatch[] {
	const groups: GroupedMatch[] = [];
	let currentDate = "";

	const sortedMatches = [...matches].sort(
		(a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime(),
	);

	for (const match of sortedMatches) {
		const matchDate = new Date(match.utcDate).toDateString();
		if (matchDate !== currentDate) {
			currentDate = matchDate;
			groups.push({
				type: "header",
				date: match.utcDate,
				key: `header-${matchDate}`,
			});
		}
		groups.push({
			type: "match",
			match,
			key: `match-${match.id}`,
		});
	}

	return groups;
}

export function NextMatchweekScreen() {
	const [matches, setMatches] = useState<Match[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [refreshing, setRefreshing] = useState(false);
	const [matchweek, setMatchweek] = useState<number | null>(null);

	const { isRevealed, handleReveal, handleRevealAll, allRevealed } = useRevealedMatches(matches);

	const fetchData = useCallback(async () => {
		try {
			setError(null);
			const response = await getNextMatchweekMatches();
			setMatches(response.matches);
			if (response.matches.length > 0) {
				const matchweekNum = response.matches[0].matchday;
				setMatchweek(matchweekNum);
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load matches");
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
		setMatches((prev) => prev.map((m) => (m.id === updatedMatch.id ? updatedMatch : m)));
	}, []);

	if (loading) {
		return <LoadingState message="Loading next matchweek..." />;
	}

	if (error) {
		return <ErrorState message={error} onRetry={fetchData} />;
	}

	if (matches.length === 0) {
		return <EmptyState message="No upcoming matches scheduled" />;
	}

	const groupedData = groupMatchesByDate(matches);

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.title}>Matchweek {matchweek}</Text>
				<RevealToggle allRevealed={allRevealed} onToggle={handleRevealAll} />
			</View>

			<FlatList
				data={groupedData}
				keyExtractor={(item) => item.key}
				renderItem={({ item }) => {
					if (item.type === "header") {
						return <MatchDateHeader date={item.date} />;
					}
					return (
						<MatchCard
							match={item.match}
							isRevealed={isRevealed(item.match.id)}
							onReveal={() => handleReveal(item.match.id)}
							onMatchUpdate={handleMatchUpdate}
						/>
					);
				}}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={handleRefresh}
						tintColor={colors.secondary}
					/>
				}
				contentContainerStyle={styles.list}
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
	list: {
		paddingBottom: 16,
	},
});
