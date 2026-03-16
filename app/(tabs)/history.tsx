import React, { useMemo } from "react";
import { View, Text, SectionList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore } from "../../store";
import { useTheme, useFontScale, fs } from "../../hooks/useTheme";
import { HistoryEntry } from "../../types";
import { ACCENT } from "../../constants/theme";

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function HistoryScreen() {
  const theme = useTheme();
  const scale = useFontScale();
  const history = useStore((s) => s.history);

  const sections = useMemo(() => {
    const groups: Record<string, HistoryEntry[]> = {};
    for (const entry of history) {
      const key = formatDate(entry.timestamp);
      if (!groups[key]) groups[key] = [];
      groups[key].push(entry);
    }
    return Object.entries(groups).map(([title, data]) => ({ title, data }));
  }, [history]);

  // HISTORY_ITEM: แสดงผลแต่ละ entry — delta รวม + valueBefore→valueAfter
  const renderItem = ({ item }: { item: HistoryEntry }) => {
    const isReset = item.delta === 0;
    const isPositive = item.delta > 0;
    const deltaStr = isReset
      ? "reset"
      : `${isPositive ? "+" : ""}${item.delta}`;
    const rangeStr = `${item.valueBefore} → ${item.valueAfter}`;
    const color = isReset ? theme.textMuted : isPositive ? ACCENT : "#7CB9E8";

    return (
      <View
        style={[
          styles.row,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View>
          <Text
            style={[
              styles.rowName,
              { color: theme.text, fontSize: fs(14, scale) },
            ]}
          >
            {item.counterName}
          </Text>
          <Text
            style={[
              styles.rowTime,
              { color: theme.textMuted, fontSize: fs(11, scale) },
            ]}
          >
            {formatTime(item.timestamp)}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={[styles.rowDelta, { color, fontSize: fs(16, scale) }]}>
            {deltaStr}
          </Text>
          <Text
            style={{
              color: theme.textMuted,
              fontSize: fs(11, scale),
              marginTop: 2,
            }}
          >
            {rangeStr}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* HISTORY_HEADER */}
      <View style={styles.header}>
        <Text
          style={[styles.title, { color: theme.text, fontSize: fs(34, scale) }]}
        >
          History
        </Text>
      </View>

      <View style={{ flex: 1 }}>
        {history.length === 0 ? (
          <Text
            style={{
              color: theme.textMuted,
              textAlign: "center",
              marginTop: 60,
              fontSize: fs(15, scale),
            }}
          >
            No history yet
          </Text>
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            renderSectionHeader={({ section: { title } }) => (
              <Text
                style={[
                  styles.sectionLabel,
                  { color: theme.textDim, fontSize: fs(11, scale) },
                ]}
              >
                {title}
              </Text>
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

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
  sectionLabel: { paddingVertical: 8, paddingHorizontal: 4 },
  row: {
    borderRadius: 14,
    padding: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    borderWidth: 0.5,
  },
  rowName: { fontWeight: "400" },
  rowTime: { marginTop: 2 },
  rowDelta: { fontWeight: "600" },
  adStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderTopWidth: 0.5,
  },
});
