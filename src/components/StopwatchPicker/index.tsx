import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { formatStopwatchTime } from '../../modules/Stopwatch/stopwatchSlice';
import { theme } from '../../theme/theme';
import type { StopwatchSession } from '../../types/Stopwatch';
import styles from './style';

export type StopwatchPickerState = {
  sessions: StopwatchSession[];
  error: string | null;
};

type Props = {
  picker: StopwatchPickerState | null;
  onSelect: (id: string) => void;
  onClose: () => void;
  onRetry: () => void;
};

const StopwatchPicker = ({ picker, onSelect, onClose, onRetry }: Props) => {
  const { height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [headerHeight, setHeaderHeight] = useState(0);
  const [footerHeight, setFooterHeight] = useState(
    theme.size.touchTarget + theme.spacing.lg * 2,
  );
  if (!picker) {
    return null;
  }
  const availableHeight = Math.max(
    0,
    height - insets.top - insets.bottom - theme.spacing.section * 2,
  );
  const rowHeight =
    (theme.size.touchTarget + theme.spacing.lg * 2) * Math.max(1, fontScale);
  const listHeight = Math.min(
    rowHeight * Math.min(3, picker.sessions.length),
    Math.max(0, availableHeight - headerHeight - footerHeight - 2),
  );
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View
        style={[
          styles.overlay,
          {
            paddingTop: insets.top + theme.spacing.section,
            paddingLeft: insets.left + theme.spacing.section,
            paddingRight: insets.right + theme.spacing.section,
            paddingBottom: insets.bottom + theme.spacing.section,
          },
        ]}
      >
        <View
          accessibilityViewIsModal
          style={[styles.dialog, { maxHeight: availableHeight }]}
        >
          <ScrollView
            style={[
              styles.header,
              {
                maxHeight: Math.max(0, availableHeight - footerHeight - 2) / 2,
              },
            ]}
            contentContainerStyle={styles.headerContent}
            onLayout={event => setHeaderHeight(event.nativeEvent.layout.height)}
            keyboardShouldPersistTaps="handled"
          >
            <Text accessibilityRole="header" style={styles.title}>
              Use a saved stopwatch
            </Text>
            <Text style={styles.message}>
              Choose a session to copy its time. Your saved stopwatch stays
              unchanged.
            </Text>
            {picker.error ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {picker.error}
              </Text>
            ) : !picker.sessions.length ? (
              <>
                <Text style={styles.title}>No saved stopwatch sessions</Text>
                <Text style={styles.message}>
                  Save a session in More → Stopwatch, then try again.
                </Text>
              </>
            ) : null}
            {(picker.error || !picker.sessions.length) && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Try again"
                onPress={onRetry}
                style={styles.button}
              >
                <Text style={styles.buttonText}>Try again</Text>
              </Pressable>
            )}
          </ScrollView>
          {!picker.error && picker.sessions.length > 0 && (
            <View style={[styles.list, { height: listHeight }]}>
              <FlashList
                data={picker.sessions}
                keyExtractor={item => `${item.userId}:${item.id}`}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator
                renderItem={({ item }) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${item.title} · ${formatStopwatchTime(
                      item.elapsedMs,
                    )}`}
                    onPress={() => onSelect(item.id)}
                    style={[styles.session, { height: rowHeight }]}
                  >
                    <View style={styles.sessionText}>
                      <Text numberOfLines={1} style={styles.title}>
                        {item.title}
                      </Text>
                      <Text numberOfLines={1} style={styles.duration}>
                        {formatStopwatchTime(item.elapsedMs)}
                      </Text>
                    </View>
                    <Ionicons
                      name="arrow-forward-circle-outline"
                      size={theme.size.brandIcon}
                      color={theme.colors.primary}
                      accessible={false}
                    />
                  </Pressable>
                )}
              />
            </View>
          )}
          <View
            style={styles.footer}
            onLayout={event => setFooterHeight(event.nativeEvent.layout.height)}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              onPress={onClose}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default StopwatchPicker;
