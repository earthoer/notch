import React, { useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, Modal, StyleSheet, Platform,
} from 'react-native';
import { useStore } from '../store';
import { ACCENT } from '../constants/theme';

const AD_THRESHOLD = 5; // แสดง ad หลังจากเปิดแอพครั้งที่ 6 เป็นต้นไป

interface Props {
  visible: boolean;
  onClose: () => void;
}

// APP_OPEN_AD_MODAL: placeholder สำหรับ App Open Ad
// TODO: เมื่อพร้อม build จริง ให้แทนที่ modal นี้ด้วย react-native-google-mobile-ads AppOpenAd
function AppOpenAdModal({ visible, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.box}>
          {/* AD_LABEL */}
          <View style={styles.adLabel}>
            <Text style={styles.adLabelText}>Ad</Text>
          </View>

          {/* AD_PLACEHOLDER: แทนที่ด้วย real ad unit */}
          <View style={styles.adContent}>
            <Text style={styles.adTitle}>Advertisement</Text>
            <Text style={styles.adSub}>Your ad will appear here</Text>
          </View>

          {/* CLOSE_BUTTON: ปิดได้ทันที ไม่ต้องรอ */}
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕  Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// APP_OPEN_AD_CONTROLLER: logic ว่าจะแสดงหรือไม่
export function useAppOpenAd() {
  const appOpenCount = useStore((s) => s.settings.appOpenCount ?? 0);
  const incrementAppOpenCount = useStore((s) => s.incrementAppOpenCount);
  const [showAd, setShowAd] = React.useState(false);
  const counted = useRef(false);

  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    incrementAppOpenCount();
    // appOpenCount คือ count ก่อน increment → ถ้า >= AD_THRESHOLD แสดงว่าเป็นครั้งที่ 6+
    if (appOpenCount >= AD_THRESHOLD) {
      setShowAd(true);
    }
  }, []);

  return { showAd, closeAd: () => setShowAd(false) };
}

export default AppOpenAdModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    width: 320,
    borderRadius: 16,
    backgroundColor: '#1e1e1e',
    overflow: 'hidden',
  },
  adLabel: {
    alignSelf: 'flex-start',
    margin: 10,
    borderWidth: 0.5,
    borderColor: '#555',
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  adLabelText: { color: '#888', fontSize: 10 },
  adContent: {
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2a2a2a',
    marginHorizontal: 12,
    borderRadius: 10,
  },
  adTitle: { color: '#fff', fontSize: 18, fontWeight: '500' },
  adSub: { color: '#888', fontSize: 12, marginTop: 6 },
  closeBtn: {
    margin: 12,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: ACCENT,
    alignItems: 'center',
  },
  closeBtnText: { color: '#fff', fontSize: 14, fontWeight: '500' },
});
