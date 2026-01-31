import { useState } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getMatch } from "../api/footballData";
import { colors } from "../theme/colors";
import type { Match } from "../types";

interface MatchCardProps {
	match: Match;
	isRevealed: boolean;
	onReveal: () => void;
	onMatchUpdate?: (updatedMatch: Match) => void;
	showDate?: boolean;
}

function formatTime(utcDate: string): string {
	const date = new Date(utcDate);
	return date.toLocaleTimeString("en-GB", {
		hour: "2-digit",
		minute: "2-digit",
	});
}

function formatDate(utcDate: string): string {
	const date = new Date(utcDate);
	return date.toLocaleDateString("en-GB", {
		weekday: "short",
		day: "numeric",
		month: "short",
	});
}

function getStatusText(status: Match["status"]): string {
	switch (status) {
		case "IN_PLAY":
		case "PAUSED":
			return "LIVE";
		case "FINISHED":
			return "FT";
		case "SCHEDULED":
		case "TIMED":
			return "";
		case "POSTPONED":
			return "PPD";
		case "CANCELLED":
			return "CAN";
		default:
			return status;
	}
}

function getStatusColor(status: Match["status"]): string {
	switch (status) {
		case "IN_PLAY":
		case "PAUSED":
			return colors.live;
		case "FINISHED":
			return colors.finished;
		default:
			return colors.scheduled;
	}
}

function getBroadcaster(competitionCode: string): string | null {
	switch (competitionCode) {
		case "PL":
			return "Peacock / NBC";
		case "CL":
			return "Paramount+";
		case "EL":
			return "Paramount+";
		case "FAC":
			return "ESPN+";
		case "FLC":
			return "Paramount+";
		default:
			return null;
	}
}

export function MatchCard({
	match,
	isRevealed,
	onReveal,
	onMatchUpdate,
	showDate,
}: MatchCardProps) {
	const [refreshing, setRefreshing] = useState(false);
	const [refreshError, setRefreshError] = useState(false);
	const isLive = match.status === "IN_PLAY" || match.status === "PAUSED";
	const isFinished = match.status === "FINISHED";
	const hasScore = isLive || isFinished;
	const statusText = getStatusText(match.status);
	const showRefresh = isRevealed && isLive && onMatchUpdate;

	const homeScore = match.score.fullTime.home;
	const awayScore = match.score.fullTime.away;
	const broadcaster = getBroadcaster(match.competition.code);

	const handleRefresh = async () => {
		if (!onMatchUpdate) return;
		setRefreshing(true);
		setRefreshError(false);
		try {
			const updated = await getMatch(match.id);
			onMatchUpdate(updated);
		} catch (error) {
			console.error("Failed to refresh match:", error);
			setRefreshError(true);
			// Clear error after 3 seconds
			setTimeout(() => setRefreshError(false), 3000);
		} finally {
			setRefreshing(false);
		}
	};

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.time}>
					{showDate ? `${formatDate(match.utcDate)} • ` : ""}
					{formatTime(match.utcDate)}
					{broadcaster && !isFinished ? ` • ${broadcaster}` : ""}
				</Text>
				{statusText ? (
					<Text style={[styles.status, { color: getStatusColor(match.status) }]}>{statusText}</Text>
				) : null}
			</View>

			<View style={styles.matchRow}>
				{/* Home Team */}
				<View style={styles.teamContainer}>
					<Image source={{ uri: match.homeTeam.crest }} style={styles.crest} resizeMode="contain" />
					<Text style={styles.teamName} numberOfLines={1}>
						{match.homeTeam.shortName || match.homeTeam.name}
					</Text>
				</View>

				{/* Score */}
				<View style={styles.scoreContainer}>
					{hasScore ? (
						isRevealed ? (
							<>
								<View style={styles.scoreBox}>
									<Text style={styles.score}>{homeScore}</Text>
									<Text style={styles.scoreDivider}>-</Text>
									<Text style={styles.score}>{awayScore}</Text>
								</View>
								{showRefresh && (
									<TouchableOpacity
										onPress={handleRefresh}
										disabled={refreshing}
										style={[styles.refreshButton, refreshError && styles.refreshButtonError]}
									>
										{refreshing ? (
											<ActivityIndicator size="small" color={colors.secondary} />
										) : (
											<Text style={[styles.refreshButtonText, refreshError && styles.refreshButtonTextError]}>
												{refreshError ? "FAILED" : "REFRESH"}
											</Text>
										)}
									</TouchableOpacity>
								)}
							</>
						) : (
							<TouchableOpacity onPress={onReveal} style={styles.hiddenScore}>
								<Text style={styles.hiddenScoreText}>SHOW</Text>
							</TouchableOpacity>
						)
					) : (
						<Text style={styles.vsText}>vs</Text>
					)}
				</View>

				{/* Away Team */}
				<View style={[styles.teamContainer, styles.awayTeam]}>
					<Image source={{ uri: match.awayTeam.crest }} style={styles.crest} resizeMode="contain" />
					<Text style={styles.teamName} numberOfLines={1}>
						{match.awayTeam.shortName || match.awayTeam.name}
					</Text>
				</View>
			</View>
		</View>
	);
}

interface MatchDateHeaderProps {
	date: string;
}

export function MatchDateHeader({ date }: MatchDateHeaderProps) {
	return (
		<View style={styles.dateHeader}>
			<Text style={styles.dateText}>{formatDate(date)}</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		backgroundColor: colors.surface,
		borderRadius: 12,
		padding: 16,
		marginHorizontal: 16,
		marginVertical: 6,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 12,
	},
	time: {
		color: colors.textSecondary,
		fontSize: 12,
	},
	status: {
		fontSize: 12,
		fontWeight: "700",
	},
	refreshButton: {
		backgroundColor: colors.primary,
		paddingHorizontal: 16,
		borderRadius: 6,
		marginTop: 8,
		height: 32,
		minWidth: 80,
		alignItems: "center",
		justifyContent: "center",
	},
	refreshButtonText: {
		color: colors.secondary,
		fontSize: 12,
		fontWeight: "700",
	},
	refreshButtonError: {
		backgroundColor: colors.live,
	},
	refreshButtonTextError: {
		color: colors.textPrimary,
	},
	matchRow: {
		flexDirection: "row",
		alignItems: "center",
	},
	teamContainer: {
		flex: 1,
		alignItems: "center",
	},
	awayTeam: {
		alignItems: "center",
	},
	crest: {
		width: 40,
		height: 40,
		marginBottom: 8,
	},
	teamName: {
		color: colors.textPrimary,
		fontSize: 12,
		fontWeight: "500",
		textAlign: "center",
	},
	scoreContainer: {
		paddingHorizontal: 16,
		minWidth: 80,
		minHeight: 70,
		alignItems: "center",
		justifyContent: "center",
	},
	scoreBox: {
		flexDirection: "row",
		alignItems: "center",
	},
	score: {
		color: colors.textPrimary,
		fontSize: 24,
		fontWeight: "700",
		minWidth: 24,
		textAlign: "center",
	},
	scoreDivider: {
		color: colors.textSecondary,
		fontSize: 20,
		marginHorizontal: 8,
	},
	hiddenScore: {
		backgroundColor: colors.primary,
		paddingHorizontal: 16,
		paddingVertical: 8,
		borderRadius: 6,
	},
	hiddenScoreText: {
		color: colors.secondary,
		fontSize: 12,
		fontWeight: "700",
	},
	vsText: {
		color: colors.textSecondary,
		fontSize: 16,
	},
	dateHeader: {
		paddingHorizontal: 16,
		paddingTop: 16,
		paddingBottom: 8,
	},
	dateText: {
		color: colors.textSecondary,
		fontSize: 14,
		fontWeight: "600",
	},
});
