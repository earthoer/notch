import React, { useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
  Platform,
  PanResponder,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore } from "../../store";
import { useShallow } from "zustand/react/shallow";
import { useTheme, useFontScale, fs } from "../../hooks/useTheme";
import { ACCENT } from "../../constants/theme";
import { FocusMode } from "../../components/FocusMode";

const triggerHaptic = async () => {
  if (Platform.OS === "web") return;
  // haptics disabled for Expo Go compatibility
};

const SWIPE_THRESHOLD = 80;
const DELETE_BTN_WIDTH = 100;

// DELETE_MODAL: ใช้ custom Modal แทน Alert เพื่อให้ทำงานได้ทั้ง web และ native
function DeleteModal({
  visible,
  name,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  name: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const theme = useTheme();
  const scale = useFontScale();
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.confirmBox, { backgroundColor: theme.surface }]}>
          <Text
            style={[
              styles.confirmTitle,
              { color: theme.text, fontSize: fs(17, scale) },
            ]}
          >
            {name}
          </Text>
          <Text
            style={{
              color: theme.textMuted,
              fontSize: fs(14, scale),
              marginBottom: 20,
            }}
          >
            Delete this counter?
          </Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <TouchableOpacity
              onPress={onCancel}
              style={[styles.modalBtn, { borderColor: theme.border }]}
            >
              <Text style={{ color: theme.textMuted, fontSize: fs(15, scale) }}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              style={[
                styles.modalBtn,
                { backgroundColor: "#FF3B30", borderColor: "#FF3B30" },
              ]}
            >
              <Text
                style={{
                  color: "#fff",
                  fontSize: fs(15, scale),
                  fontWeight: "600",
                }}
              >
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// COUNTER_CARD: swipe ซ้ายเพื่อแสดงปุ่ม Delete
function CounterCard({
  counter,
  isFocused,
  isAnyFocused,
  onFocus,
  onDelete,
}: {
  counter: any;
  isFocused: boolean;
  isAnyFocused: boolean;
  onFocus: () => void;
  onDelete: () => void;
}) {
  const theme = useTheme();
  const scale = useFontScale();
  const translateX = useRef(new Animated.Value(0)).current;
  const onDeleteRef = useRef(onDelete);
  onDeleteRef.current = onDelete;

  const { increment, decrement, settings } = useStore(
    useShallow((s) => ({
      increment: s.increment,
      decrement: s.decrement,
      settings: s.settings,
    })),
  );
  const progress =
    counter.goal > 0 ? Math.min(counter.value / counter.goal, 1) : null;
  const cardBg = isFocused ? counter.color : theme.surface;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => {
        if (g.dx < 0) translateX.setValue(Math.max(g.dx, -DELETE_BTN_WIDTH));
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx < -SWIPE_THRESHOLD) {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
          onDeleteRef.current();
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        }
      },
    }),
  ).current;

  const closeSwipe = () => {
    Animated.spring(translateX, { toValue: 0, useNativeDriver: false }).start();
  };

  return (
    <View style={{ borderRadius: 18, overflow: "hidden" }}>
      {/* DELETE_BTN_BEHIND */}
      <Animated.View
        style={[
          styles.deleteBehind,
          {
            width: translateX.interpolate({
              inputRange: [-DELETE_BTN_WIDTH, 0],
              outputRange: [DELETE_BTN_WIDTH + 18, 0],
              extrapolate: "clamp",
            }),
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            closeSwipe();
            onDeleteRef.current();
          }}
          style={styles.deleteBtn}
        >
          <Text
            style={{
              color: "#fff",
              fontSize: fs(14, scale),
              fontWeight: "600",
            }}
          >
            Delete
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {/* CARD_MAIN */}
      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity
          onPress={() => {
            closeSwipe();
            onFocus();
          }}
          activeOpacity={0.85}
          style={{ opacity: isAnyFocused && !isFocused ? 0.4 : 1 }}
        >
          <View
            style={[
              styles.card,
              {
                backgroundColor: cardBg,
                borderColor: isFocused ? "transparent" : theme.border,
              },
            ]}
          >
            <View style={styles.cardRow}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.cardLabel,
                    {
                      color: isFocused
                        ? "rgba(255,255,255,0.7)"
                        : theme.textMuted,
                      fontSize: fs(13, scale),
                    },
                  ]}
                >
                  {counter.name}
                </Text>
                <Text
                  style={[
                    styles.cardNum,
                    {
                      color: isFocused ? "#fff" : theme.text,
                      fontSize: fs(42, scale),
                    },
                  ]}
                >
                  {counter.value}
                </Text>
                <Text
                  style={{
                    fontSize: fs(10, scale),
                    color: isFocused ? "rgba(255,255,255,0.4)" : theme.textDim,
                    marginTop: 2,
                  }}
                >
                  tap to focus · swipe to delete
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 6 }}>
                <TouchableOpacity
                  onPress={() => {
                    if (settings.haptic) triggerHaptic();
                    decrement(counter.id);
                  }}
                  style={[
                    styles.ctrlBtn,
                    {
                      backgroundColor: isFocused
                        ? "rgba(0,0,0,0.15)"
                        : "rgba(128,128,128,0.15)",
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: fs(24, scale),
                      color: isFocused ? "#fff" : theme.text,
                      lineHeight: 26,
                    }}
                  >
                    −
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (settings.haptic) triggerHaptic();
                    increment(counter.id);
                  }}
                  style={[
                    styles.ctrlBtn,
                    {
                      backgroundColor: isFocused
                        ? "rgba(0,0,0,0.15)"
                        : "rgba(128,128,128,0.15)",
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: fs(24, scale),
                      color: isFocused ? "#fff" : theme.text,
                      lineHeight: 26,
                    }}
                  >
                    +
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            {progress !== null && (
              <View
                style={[
                  styles.progressWrap,
                  {
                    backgroundColor: isFocused
                      ? "rgba(0,0,0,0.15)"
                      : "rgba(128,128,128,0.12)",
                  },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: (progress * 100 + "%") as any,
                      backgroundColor: isFocused
                        ? "rgba(255,255,255,0.8)"
                        : ACCENT,
                    },
                  ]}
                />
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

export default function CountersScreen() {
  const theme = useTheme();
  const scale = useFontScale();
  const { counters, addCounter, removeCounter, focusedId, setFocused } =
    useStore(
      useShallow((s) => ({
        counters: s.counters,
        addCounter: s.addCounter,
        removeCounter: s.removeCounter,
        focusedId: s.focusedId,
        setFocused: s.setFocused,
      })),
    );
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newName, setNewName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const focusedCounter = counters.find((c) => c.id === focusedId);

  const handleAdd = () => {
    if (!newName.trim()) return;
    addCounter(newName.trim());
    setNewName("");
    setAddModalVisible(false);
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.header}>
        <Text
          style={[styles.title, { color: theme.text, fontSize: fs(34, scale) }]}
        >
          Notch
        </Text>
        <TouchableOpacity
          onPress={() => setAddModalVisible(true)}
          style={styles.addBtn}
        >
          <Text
            style={{ color: "#fff", fontSize: fs(26, scale), lineHeight: 28 }}
          >
            +
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {counters.length === 0 && (
          <Text
            style={{
              color: theme.textMuted,
              textAlign: "center",
              marginTop: 60,
              fontSize: fs(15, scale),
            }}
          >
            Tap + to add a counter
          </Text>
        )}
        {counters.map((c) => (
          <CounterCard
            key={c.id}
            counter={c}
            isFocused={focusedId === c.id}
            isAnyFocused={focusedId !== null}
            onFocus={() => setFocused(focusedId === c.id ? null : c.id)}
            onDelete={() => setDeleteTarget({ id: c.id, name: c.name })}
          />
        ))}
      </ScrollView>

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

      {focusedCounter && (
        <FocusMode counter={focusedCounter} onClose={() => setFocused(null)} />
      )}

      {/* DELETE_CONFIRM */}
      <DeleteModal
        visible={deleteTarget !== null}
        name={deleteTarget?.name ?? ""}
        onConfirm={() => {
          if (deleteTarget) {
            removeCounter(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* ADD_MODAL */}
      <Modal visible={addModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.surface }]}>
            <Text
              style={[
                styles.modalTitle,
                { color: theme.text, fontSize: fs(18, scale) },
              ]}
            >
              New counter
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  color: theme.text,
                  borderColor: theme.border,
                  backgroundColor: theme.bg,
                  fontSize: fs(16, scale),
                },
              ]}
              placeholder="Name"
              placeholderTextColor={theme.textMuted}
              value={newName}
              onChangeText={setNewName}
              autoFocus
              onSubmitEditing={handleAdd}
            />
            <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
              <TouchableOpacity
                onPress={() => {
                  setAddModalVisible(false);
                  setNewName("");
                }}
                style={[styles.modalBtn, { borderColor: theme.border }]}
              >
                <Text
                  style={{ color: theme.textMuted, fontSize: fs(15, scale) }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAdd}
                style={[
                  styles.modalBtn,
                  { backgroundColor: ACCENT, borderColor: ACCENT },
                ]}
              >
                <Text
                  style={{
                    color: "#fff",
                    fontSize: fs(15, scale),
                    fontWeight: "500",
                  }}
                >
                  Add
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: { fontWeight: "600", letterSpacing: -0.5 },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { paddingHorizontal: 16, gap: 10, paddingBottom: 16 },
  card: {
    borderRadius: 18,
    padding: 18,
    paddingHorizontal: 20,
    borderWidth: 0.5,
    gap: 10,
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardLabel: { fontWeight: "400" },
  cardNum: { fontWeight: "500", letterSpacing: -1 },
  ctrlBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  progressWrap: { height: 3, borderRadius: 2, overflow: "hidden" },
  progressFill: { height: 3, borderRadius: 2 },
  adStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderTopWidth: 0.5,
  },
  deleteBehind: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#FF3B30",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
  },
  deleteBtn: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalBox: { width: 280, borderRadius: 20, padding: 24 },
  confirmBox: { width: 280, borderRadius: 20, padding: 24 },
  confirmTitle: { fontWeight: "600", marginBottom: 6 },
  modalTitle: { fontWeight: "500", marginBottom: 16 },
  modalInput: {
    borderWidth: 0.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 8,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 0.5,
    alignItems: "center",
  },
});
