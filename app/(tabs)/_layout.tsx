import { Tabs } from "expo-router";
import { useTheme } from "../../hooks/useTheme";
import { ACCENT } from "../../constants/theme";
import { Text } from "react-native";

// TAB_ICON: icon ของแต่ละ tab
function TabIcon({ symbol, focused }: { symbol: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: 26, color: focused ? ACCENT : "#666" }}>
      {symbol}
    </Text>
  );
}

// TAB_LAYOUT: layout หลักของ tab navigation
export default function TabLayout() {
  const theme = useTheme();

  return (
    // TAB_NAVIGATOR: config ของ Tabs
    <Tabs
      screenOptions={{
        headerShown: false,
        // TAB_BAR_STYLE: style ของ tab bar ด้านล่าง
        tabBarStyle: {
          backgroundColor: theme.tabBg,
          borderTopColor: theme.border,
          borderTopWidth: 0.2,
          height: 85,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarActiveTintColor: ACCENT,
        tabBarInactiveTintColor: theme.textDim,
        // TAB_LABEL_STYLE: ขนาด label ใต้ icon
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      {/* TAB_COUNTERS: tab หน้า counter หลัก */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Counters",
          tabBarIcon: ({ focused }) => <TabIcon symbol="◉" focused={focused} />,
        }}
      />
      {/* TAB_HISTORY: tab หน้า history */}
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="☰" focused={focused} />
          ),
        }}
      />
      {/* TAB_SETTINGS: tab หน้า settings */}
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ focused }) => <TabIcon symbol="⚙" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
