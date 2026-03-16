import React from "react";
import {
  View,
  Text,
  Switch,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore } from "../../store";
import { useShallow } from "zustand/react/shallow";
import { useTheme } from "../../hooks/useTheme";
import { useFontScale, fs } from "../../hooks/useTheme";
import { ACCENT } from "../../constants/theme";

// SETTINGS_ROW: row แต่ละรายการ
function Row({
  label,
  sub,
  right,
}: {
  label: string;
  sub?: string;
  right: React.ReactNode;
}) {
  const theme = useTheme();
  const scale = useFontScale();
  return (
    <View
      style={[
        styles.row,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={[
            styles.rowLabel,
            { color: theme.text, fontSize: fs(14, scale) },
          ]}
        >
          {label}
        </Text>
        {sub && (
          <Text
            style={[
              styles.rowSub,
              { color: theme.textMuted, fontSize: fs(11, scale) },
            ]}
          >
            {sub}
          </Text>
        )}
      </View>
      {right}
    </View>
  );
}

// SETTINGS_SECTION: header แต่ละ section
function Section({ label }: { label: string }) {
  const theme = useTheme();
  const scale = useFontScale();
  return (
    <Text
      style={[
        styles.section,
        { color: theme.textDim, fontSize: fs(11, scale) },
      ]}
    >
      {label}
    </Text>
  );
}

// FONT_SIZE_PICKER: ปุ่มเลือกขนาดตัวอักษร
function FontSizePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: "small" | "medium" | "large") => void;
}) {
  const theme = useTheme();
  const options: { key: "small" | "medium" | "large"; label: string }[] = [
    { key: "small", label: "S" },
    { key: "medium", label: "M" },
    { key: "large", label: "L" },
  ];
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      {options.map((o) => (
        <TouchableOpacity
          key={o.key}
          onPress={() => onChange(o.key)}
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: value === o.key ? ACCENT : theme.inputBg,
            borderWidth: 0.5,
            borderColor: value === o.key ? ACCENT : theme.border,
          }}
        >
          <Text
            style={{
              color: value === o.key ? "#fff" : theme.textMuted,
              fontSize: 13,
              fontWeight: "600",
            }}
          >
            {o.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const scale = useFontScale();
  const { settings, updateSettings, clearHistory } = useStore(
    useShallow((s) => ({
      settings: s.settings,
      updateSettings: s.updateSettings,
      clearHistory: s.clearHistory,
    })),
  );

  const handleClearHistory = () => {
    Alert.alert("Clear history", "Remove all history logs?", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: clearHistory },
    ]);
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* SETTINGS_HEADER */}
      <View style={styles.header}>
        <Text
          style={[styles.title, { color: theme.text, fontSize: fs(34, scale) }]}
        >
          Settings
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION_APPEARANCE */}
        <Section label="Appearance" />
        <Row
          label="Dark mode"
          sub="Switch app theme"
          right={
            <Switch
              value={settings.darkMode}
              onValueChange={(v) => updateSettings({ darkMode: v })}
              trackColor={{ false: "#3a3a3a", true: ACCENT }}
              thumbColor="#fff"
            />
          }
        />
        <Row
          label="Font size"
          sub="Text size across the app"
          right={
            <FontSizePicker
              value={settings.fontSize ?? "medium"}
              onChange={(v) => updateSettings({ fontSize: v })}
            />
          }
        />

        {/* SECTION_COUNTER_DEFAULTS */}
        <Section label="Counter defaults" />
        <Row
          label="Step size"
          sub="Increment per tap"
          right={
            <TextInput
              style={[
                styles.numInput,
                {
                  color: theme.text,
                  borderColor: theme.border,
                  backgroundColor: theme.inputBg,
                  fontSize: fs(14, scale),
                },
              ]}
              keyboardType="number-pad"
              value={String(settings.defaultStep)}
              onChangeText={(v) => {
                const n = parseInt(v, 10);
                if (!isNaN(n) && n > 0) updateSettings({ defaultStep: n });
              }}
            />
          }
        />
        <Row
          label="Default goal"
          sub="Target count (0 = none)"
          right={
            <TextInput
              style={[
                styles.numInput,
                {
                  color: theme.text,
                  borderColor: theme.border,
                  backgroundColor: theme.inputBg,
                  fontSize: fs(14, scale),
                },
              ]}
              keyboardType="number-pad"
              value={String(settings.defaultGoal)}
              onChangeText={(v) => {
                const n = parseInt(v, 10);
                if (!isNaN(n) && n >= 0) updateSettings({ defaultGoal: n });
              }}
            />
          }
        />

        {/* SECTION_BEHAVIOUR */}
        <Section label="Behaviour" />
        <Row
          label="Haptic feedback"
          right={
            <Switch
              value={settings.haptic}
              onValueChange={(v) => updateSettings({ haptic: v })}
              trackColor={{ false: "#3a3a3a", true: ACCENT }}
              thumbColor="#fff"
            />
          }
        />
        <Row
          label="Confirm reset"
          right={
            <Switch
              value={settings.confirmReset}
              onValueChange={(v) => updateSettings({ confirmReset: v })}
              trackColor={{ false: "#3a3a3a", true: ACCENT }}
              thumbColor="#fff"
            />
          }
        />

        {/* SECTION_DATA */}
        <Section label="Data" />
        <Row
          label="Clear all history"
          right={
            <TouchableOpacity onPress={handleClearHistory}>
              <Text style={{ color: ACCENT, fontSize: fs(13, scale) }}>
                Clear
              </Text>
            </TouchableOpacity>
          }
        />
      </ScrollView>

      {/* AD_STRIP */}
      <View
        style={[
          styles.adStrip,
          { backgroundColor: theme.adBg, borderTopColor: theme.border },
        ]}
      >
        <Text
          style={{
            color: theme.textDim,
            fontSize: 10,
            borderColor: theme.textDim,
            borderWidth: 0.5,
            paddingHorizontal: 5,
            paddingVertical: 2,
            borderRadius: 3,
            marginRight: 6,
          }}
        >
          Ad
        </Text>
        <Text style={{ color: theme.textDim, fontSize: 11 }}>
          Banner · AdMob
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 },
  title: { fontWeight: "600", letterSpacing: -0.5 },
  list: { paddingHorizontal: 14, paddingBottom: 12 },
  section: { paddingTop: 12, paddingBottom: 4, paddingHorizontal: 4 },
  row: {
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
    borderWidth: 0.5,
  },
  rowLabel: { fontWeight: "400" },
  rowSub: { marginTop: 2 },
  numInput: {
    width: 64,
    height: 40,
    borderRadius: 8,
    borderWidth: 0.5,
    textAlign: "center",
    fontWeight: "500",
    paddingHorizontal: 8,
    paddingVertical: 0,
  },
  adStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderTopWidth: 0.5,
  },
});
