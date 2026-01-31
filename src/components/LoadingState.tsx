import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../theme/colors";

interface LoadingStateProps {
	message?: string;
}

export function LoadingState({ message = "Loading..." }: LoadingStateProps) {
	return (
		<View style={styles.container}>
			<ActivityIndicator size="large" color={colors.secondary} />
			<Text style={styles.text}>{message}</Text>
		</View>
	);
}

interface ErrorStateProps {
	message: string;
	onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
	return (
		<View style={styles.container}>
			<Text style={styles.errorIcon}>⚠️</Text>
			<Text style={styles.errorText}>{message}</Text>
			{onRetry && (
				<TouchableOpacity style={styles.retryButton} onPress={onRetry}>
					<Text style={styles.retryText}>Retry</Text>
				</TouchableOpacity>
			)}
		</View>
	);
}

interface EmptyStateProps {
	message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
	return (
		<View style={styles.container}>
			<Text style={styles.emptyIcon}>📋</Text>
			<Text style={styles.text}>{message}</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: 32,
	},
	text: {
		color: colors.textSecondary,
		fontSize: 16,
		marginTop: 16,
	},
	errorIcon: {
		fontSize: 48,
	},
	errorText: {
		color: colors.textSecondary,
		fontSize: 16,
		marginTop: 16,
		textAlign: "center",
	},
	retryButton: {
		marginTop: 24,
		backgroundColor: colors.primary,
		paddingHorizontal: 32,
		paddingVertical: 12,
		borderRadius: 8,
	},
	retryText: {
		color: colors.secondary,
		fontSize: 16,
		fontWeight: "600",
	},
	emptyIcon: {
		fontSize: 48,
	},
});
