import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { StatusBar, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AppNavigation } from "./navigation/AppNavigation";
import { colors } from "./theme/colors";

const theme = {
	...DarkTheme,
	colors: {
		...DarkTheme.colors,
		primary: colors.primary,
		background: colors.background,
		card: colors.surface,
		text: colors.textPrimary,
		border: colors.divider,
		notification: colors.accent,
	},
};

export default function App() {
	return (
		<SafeAreaProvider>
			<SafeAreaView style={styles.container} edges={["top", "bottom"]}>
				<StatusBar barStyle="light-content" backgroundColor={colors.background} />
				<NavigationContainer theme={theme}>
					<AppNavigation />
				</NavigationContainer>
			</SafeAreaView>
		</SafeAreaProvider>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background,
	},
});
