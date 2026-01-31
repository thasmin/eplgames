import { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { getMatchweekMatches } from "../api/footballData";
import { EmptyState, ErrorState, LoadingState } from "../components/LoadingState";
import { MatchCard, MatchDateHeader } from "../components/MatchCard";
import { RevealToggle } from "../components/RevealToggle";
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

export function MatchweekScreen() {
	const [matches, setMatches] = useState<Match[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [refreshing, setRefreshing] = useState(false);
	const [revealedMatches, setRevealedMatches] = useState<Set<number>>(new Set());
	const [matchweek, setMatchweek] = useState<number | null>(null);

	const fetchData = useCallback(async () => {
		try {
			setError(null);
			const response = await getMatchweekMatches();
			setMatches(response.matches);
			if (response.matches.length > 0) {
				setMatchweek(response.matches[0].matchday);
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

	const handleReveal = useCallback((matchId: number) => {
		setRevealedMatches((prev) => new Set(prev).add(matchId));
	}, []);

	const allRevealed = matches.every((m) => revealedMatches.has(m.id));

	const handleToggleAll = useCallback(() => {
		if (allRevealed) {
			setRevealedMatches(new Set());
		} else {
			setRevealedMatches(new Set(matches.map((m) => m.id)));
		}
	}, [matches, allRevealed]);

	if (loading) {
		return <LoadingState message="Loading matchweek..." />;
	}

	if (error) {
		return <ErrorState message={error} onRetry={fetchData} />;
	}

	if (matches.length === 0) {
		return <EmptyState message="No matches scheduled" />;
	}

	const groupedData = groupMatchesByDate(matches);

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.title}>Matchweek {matchweek}</Text>
				<RevealToggle allRevealed={allRevealed} onToggle={handleToggleAll} />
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
							isRevealed={revealedMatches.has(item.match.id)}
							onReveal={() => handleReveal(item.match.id)}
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
