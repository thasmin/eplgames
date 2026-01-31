import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StyleSheet, Text } from "react-native";
import { CupsScreen } from "../screens/CupsScreen";
import { MatchweekScreen } from "../screens/MatchweekScreen";
import { NextMatchweekScreen } from "../screens/NextMatchweekScreen";
import { TableScreen } from "../screens/TableScreen";
import { colors } from "../theme/colors";

const Tab = createBottomTabNavigator();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
	const icons: Record<string, string> = {
		Current: "⚽",
		Next: "📅",
		Cups: "🏆",
		Table: "📊",
	};

	return <Text style={[styles.icon, focused && styles.iconFocused]}>{icons[name]}</Text>;
}

export function AppNavigation() {
	return (
		<Tab.Navigator
			screenOptions={({ route }) => ({
				tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
				tabBarActiveTintColor: colors.secondary,
				tabBarInactiveTintColor: colors.textMuted,
				tabBarStyle: styles.tabBar,
				tabBarLabelStyle: styles.tabLabel,
				headerShown: false,
			})}
		>
			<Tab.Screen name="Current" component={MatchweekScreen} options={{ tabBarLabel: "Current" }} />
			<Tab.Screen name="Next" component={NextMatchweekScreen} options={{ tabBarLabel: "Next" }} />
			<Tab.Screen name="Cups" component={CupsScreen} options={{ tabBarLabel: "Cups" }} />
			<Tab.Screen name="Table" component={TableScreen} options={{ tabBarLabel: "Table" }} />
		</Tab.Navigator>
	);
}

const styles = StyleSheet.create({
	tabBar: {
		backgroundColor: colors.surface,
		borderTopColor: colors.divider,
		borderTopWidth: 1,
		paddingTop: 8,
		height: 60,
	},
	tabLabel: {
		fontSize: 11,
		fontWeight: "600",
		marginBottom: 8,
	},
	icon: {
		fontSize: 20,
	},
	iconFocused: {
		transform: [{ scale: 1.1 }],
	},
});
