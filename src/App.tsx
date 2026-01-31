import { NavigationContainer } from "@react-navigation/native";
import { StatusBar, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppNavigation } from "./navigation/AppNavigation";
import { colors } from "./theme/colors";

export default function App() {
	return (
		<SafeAreaProvider>
			<View style={styles.container}>
				<StatusBar barStyle="light-content" backgroundColor={colors.background} />
				<NavigationContainer
					theme={{
						dark: true,
						colors: {
							primary: colors.primary,
							background: colors.background,
							card: colors.surface,
							text: colors.textPrimary,
							border: colors.divider,
							notification: colors.accent,
						},
					}}
				>
					<AppNavigation />
				</NavigationContainer>
			</View>
		</SafeAreaProvider>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background,
	},
});
