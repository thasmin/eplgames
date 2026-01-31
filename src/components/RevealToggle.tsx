import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { colors } from "../theme/colors";

interface RevealToggleProps {
	allRevealed: boolean;
	onToggle: () => void;
}

export function RevealToggle({ allRevealed, onToggle }: RevealToggleProps) {
	return (
		<TouchableOpacity style={styles.button} onPress={onToggle}>
			<Text style={styles.text}>{allRevealed ? "Hide All" : "Reveal All"}</Text>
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
