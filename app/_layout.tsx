import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useStore } from "../store";
import { dark, light } from "../constants/theme";
import { ThemeContext } from "../hooks/useTheme";
import AppOpenAdModal, { useAppOpenAd } from "../components/AppOpenAd";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  const darkMode = useStore((s) => s.settings.darkMode);
  const theme = darkMode ? dark : light;
  const { showAd, closeAd } = useAppOpenAd();

  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={theme}>
        <StatusBar style={darkMode ? "light" : "dark"} />
        <Stack screenOptions={{ headerShown: false }} />
        <AppOpenAdModal visible={showAd} onClose={closeAd} />
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}
