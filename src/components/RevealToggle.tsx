import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { colors } from "../theme/colors";

interface RevealToggleProps {
	allRevealed: boolean;
	onToggle: () => void;
}

export function RevealToggle({ allRevealed, onToggle }: RevealToggleProps) {
	if (allRevealed) {
		return null;
	}

	return (
		<TouchableOpacity style={styles.button} onPress={onToggle}>
			<Text style={styles.text}>Reveal All</Text>
		</TouchableOpacity>
	);
}

const styles = StyleSheet.create({
	button: {
		backgroundColor: colors.primary,
		paddingHorizontal: 16,
		paddingVertical: 8,
		borderRadius: 20,
		marginRight: 16,
	},
	text: {
		color: colors.secondary,
		fontSize: 12,
		fontWeight: "600",
	},
});
