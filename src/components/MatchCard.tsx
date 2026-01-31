import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../theme/colors";
import type { Match } from "../types";

interface MatchCardProps {
	match: Match;
	isRevealed: boolean;
	onReveal: () => void;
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

export function MatchCard({ match, isRevealed, onReveal }: MatchCardProps) {
	const isLive = match.status === "IN_PLAY" || match.status === "PAUSED";
	const isFinished = match.status === "FINISHED";
	const hasScore = isLive || isFinished;
	const statusText = getStatusText(match.status);

	const homeScore = match.score.fullTime.home;
	const awayScore = match.score.fullTime.away;

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.time}>{formatTime(match.utcDate)}</Text>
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
						<TouchableOpacity
							onPress={onReveal}
							disabled={isRevealed}
							style={styles.scoreTouchable}
						>
							{isRevealed ? (
								<View style={styles.scoreBox}>
									<Text style={styles.score}>{homeScore}</Text>
									<Text style={styles.scoreDivider}>-</Text>
									<Text style={styles.score}>{awayScore}</Text>
								</View>
							) : (
								<View style={styles.hiddenScore}>
									<Text style={styles.hiddenScoreText}>TAP</Text>
								</View>
							)}
						</TouchableOpacity>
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
	matchRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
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
		alignItems: "center",
	},
	scoreTouchable: {
		alignItems: "center",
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
