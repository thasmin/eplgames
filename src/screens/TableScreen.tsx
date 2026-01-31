import { useCallback, useEffect, useState } from "react";
import { Image, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { getStandings } from "../api/footballData";
import { ErrorState, LoadingState } from "../components/LoadingState";
import { colors } from "../theme/colors";
import type { Standing } from "../types";

export function TableScreen() {
	const [standings, setStandings] = useState<Standing[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [refreshing, setRefreshing] = useState(false);

	const fetchData = useCallback(async () => {
		try {
			setError(null);
			const response = await getStandings();
			const totalStandings = response.standings.find((s) => s.type === "TOTAL");
			if (totalStandings) {
				setStandings(totalStandings.table);
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load standings");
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

	if (loading) {
		return <LoadingState message="Loading table..." />;
	}

	if (error) {
		return <ErrorState message={error} onRetry={fetchData} />;
	}

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.title}>Premier League Table</Text>
			</View>

			<ScrollView
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={handleRefresh}
						tintColor={colors.secondary}
					/>
				}
			>
				<ScrollView horizontal showsHorizontalScrollIndicator={false}>
					<View>
						{/* Table Header */}
						<View style={styles.tableHeader}>
							<Text style={[styles.headerCell, styles.posCol]}>#</Text>
							<Text style={[styles.headerCell, styles.teamCol]}>Team</Text>
							<Text style={[styles.headerCell, styles.statCol]}>P</Text>
							<Text style={[styles.headerCell, styles.statCol]}>W</Text>
							<Text style={[styles.headerCell, styles.statCol]}>D</Text>
							<Text style={[styles.headerCell, styles.statCol]}>L</Text>
							<Text style={[styles.headerCell, styles.statCol]}>GF</Text>
							<Text style={[styles.headerCell, styles.statCol]}>GA</Text>
							<Text style={[styles.headerCell, styles.statCol]}>GD</Text>
							<Text style={[styles.headerCell, styles.ptsCol]}>Pts</Text>
						</View>

						{/* Table Rows */}
						{standings.map((standing, index) => (
							<View
								key={standing.team.id}
								style={[
									styles.tableRow,
									index % 2 === 0 ? styles.rowEven : styles.rowOdd,
									index < 4 && styles.championsLeague,
									index === 4 && styles.europaLeague,
									index >= 17 && styles.relegation,
								]}
							>
								<Text style={[styles.cell, styles.posCol, styles.posText]}>
									{standing.position}
								</Text>
								<View style={[styles.teamCell, styles.teamCol]}>
									<Image
										source={{ uri: standing.team.crest }}
										style={styles.teamCrest}
										resizeMode="contain"
									/>
									<Text style={styles.teamName} numberOfLines={1}>
										{standing.team.shortName || standing.team.name}
									</Text>
								</View>
								<Text style={[styles.cell, styles.statCol]}>{standing.playedGames}</Text>
								<Text style={[styles.cell, styles.statCol]}>{standing.won}</Text>
								<Text style={[styles.cell, styles.statCol]}>{standing.draw}</Text>
								<Text style={[styles.cell, styles.statCol]}>{standing.lost}</Text>
								<Text style={[styles.cell, styles.statCol]}>{standing.goalsFor}</Text>
								<Text style={[styles.cell, styles.statCol]}>{standing.goalsAgainst}</Text>
								<Text
									style={[
										styles.cell,
										styles.statCol,
										standing.goalDifference > 0
											? styles.positive
											: standing.goalDifference < 0
												? styles.negative
												: null,
									]}
								>
									{standing.goalDifference > 0 ? "+" : ""}
									{standing.goalDifference}
								</Text>
								<Text style={[styles.cell, styles.ptsCol, styles.ptsText]}>{standing.points}</Text>
							</View>
						))}

						{/* Legend */}
						<View style={styles.legend}>
							<View style={styles.legendItem}>
								<View style={[styles.legendDot, { backgroundColor: colors.secondary }]} />
								<Text style={styles.legendText}>Champions League</Text>
							</View>
							<View style={styles.legendItem}>
								<View style={[styles.legendDot, { backgroundColor: "#FFA500" }]} />
								<Text style={styles.legendText}>Europa League</Text>
							</View>
							<View style={styles.legendItem}>
								<View style={[styles.legendDot, { backgroundColor: colors.live }]} />
								<Text style={styles.legendText}>Relegation</Text>
							</View>
						</View>
					</View>
				</ScrollView>
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background,
	},
	header: {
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
	tableHeader: {
		flexDirection: "row",
		backgroundColor: colors.surfaceLight,
		paddingVertical: 12,
		paddingHorizontal: 8,
	},
	headerCell: {
		color: colors.textSecondary,
		fontSize: 12,
		fontWeight: "600",
		textAlign: "center",
	},
	tableRow: {
		flexDirection: "row",
		paddingVertical: 12,
		paddingHorizontal: 8,
		alignItems: "center",
	},
	rowEven: {
		backgroundColor: colors.surface,
	},
	rowOdd: {
		backgroundColor: colors.background,
	},
	championsLeague: {
		borderLeftWidth: 3,
		borderLeftColor: colors.secondary,
	},
	europaLeague: {
		borderLeftWidth: 3,
		borderLeftColor: "#FFA500",
	},
	relegation: {
		borderLeftWidth: 3,
		borderLeftColor: colors.live,
	},
	cell: {
		color: colors.textPrimary,
		fontSize: 13,
		textAlign: "center",
	},
	posCol: {
		width: 30,
	},
	posText: {
		fontWeight: "600",
	},
	teamCol: {
		width: 150,
	},
	teamCell: {
		flexDirection: "row",
		alignItems: "center",
		width: 150,
	},
	teamCrest: {
		width: 24,
		height: 24,
		marginRight: 8,
	},
	teamName: {
		color: colors.textPrimary,
		fontSize: 13,
		flex: 1,
	},
	statCol: {
		width: 36,
	},
	ptsCol: {
		width: 40,
	},
	ptsText: {
		fontWeight: "700",
		color: colors.secondary,
	},
	positive: {
		color: colors.secondary,
	},
	negative: {
		color: colors.live,
	},
	legend: {
		flexDirection: "row",
		flexWrap: "wrap",
		padding: 16,
		gap: 16,
	},
	legendItem: {
		flexDirection: "row",
		alignItems: "center",
	},
	legendDot: {
		width: 12,
		height: 12,
		borderRadius: 6,
		marginRight: 8,
	},
	legendText: {
		color: colors.textSecondary,
		fontSize: 12,
	},
});
