import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import NotificationModal from '../../components/NotificationModal';
import type { Notification } from '../../components/NotificationModal';
import {
  readStopwatchSessions,
  saveStopwatchSession,
  validateStopwatchTitle,
} from '../../handler/Stopwatch';
import { ROUTES } from '../../preference/StaticVariables';
import { useAuth } from '../../services/Context/AuthContext';
import type { MoreStackParamList } from '../../services/Navigation/types';
import { theme } from '../../theme/theme';
import type { StopwatchSession } from '../../types/Stopwatch';
import {
  formatStopwatchTime,
  getElapsedMilliseconds,
  pause,
  reloadCurrent,
  reset,
  setTitle,
  start,
} from './stopwatchSlice';
import type { StopwatchState } from './stopwatchSlice';
import styles from './style';

type Props = NativeStackScreenProps<
  MoreStackParamList,
  typeof ROUTES.STOPWATCH
>;
const Stopwatch = ({ navigation }: Props) => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const userId = user!.id;
  const stopwatch = useSelector(
    (state: { stopwatch: StopwatchState }) => state.stopwatch,
  );
  const [now, setNow] = useState(Date.now);
  const [sessions, setSessions] = useState<StopwatchSession[]>([]);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const notificationRef = useRef<Notification | null>(null);
  const busy = useRef(false);
  const mounted = useRef(false);
  const running = stopwatch.startedAt !== null;
  const hasSession = stopwatch.firstStartedAt !== null;
  const hasCurrent = hasSession || stopwatch.title.length > 0;
  const action = running ? 'Stop' : hasSession ? 'Resume' : 'Start';
  const time = formatStopwatchTime(getElapsedMilliseconds(stopwatch, now));
  const locked = notification !== null || !!stopwatch.storageError;
  const refresh = useCallback(() => {
    try {
      setSessions(
        readStopwatchSessions(userId).sort(
          (a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt),
        ),
      );
      setHistoryError(null);
    } catch {
      setSessions([]);
      setHistoryError("Couldn't read your saved sessions. Try again.");
    }
  }, [userId]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      notificationRef.current = null;
    };
  }, []);
  useFocusEffect(
    useCallback(() => {
      refresh();
      dispatch(reloadCurrent());
    }, [dispatch, refresh]),
  );
  useFocusEffect(
    useCallback(() => {
      let interval: ReturnType<typeof setInterval> | undefined;
      const updateActivity = (state: string | null | undefined) => {
        if (interval !== undefined) {
          clearInterval(interval);
          interval = undefined;
        }
        setNow(Date.now());
        if (state === 'active' && running) {
          interval = setInterval(() => setNow(Date.now()), 250);
        }
      };
      updateActivity(AppState.currentState);
      const subscription = AppState.addEventListener('change', updateActivity);
      return () => {
        subscription.remove();
        if (interval !== undefined) {
          clearInterval(interval);
        }
      };
    }, [running]),
  );
  const showNotification = (next: Notification) => {
    if (!mounted.current) {
      return;
    }
    notificationRef.current = next;
    setNotification(next);
  };
  const finishNotification = (
    expected: Notification | null,
    index?: number,
  ) => {
    if (!expected || notificationRef.current !== expected || !mounted.current) {
      return;
    }
    notificationRef.current = null;
    setNotification(null);
    return index === undefined
      ? expected.onDismiss?.()
      : expected.actions[index]?.onPress?.();
  };
  const clearCurrent = () => {
    try {
      dispatch(reset());
      setTitleError(null);
      setSaveError(null);
      setNow(Date.now());
    } catch {
      setSaveError(
        "Couldn't clear the current run. Your saved sessions are safe. Use Try again to reload it.",
      );
    }
  };
  const toggle = () => {
    if (
      busy.current ||
      notificationRef.current ||
      !mounted.current ||
      stopwatch.storageError
    ) {
      return;
    }
    const captured = Date.now();
    try {
      dispatch(
        running
          ? pause({ now: captured })
          : start({
              now: captured,
              id:
                stopwatch.id ??
                `${captured}-${Math.random().toString(36).slice(2)}`,
            }),
      );
      setNow(captured);
      setSaveError(null);
    } catch {
      setSaveError(
        'Your last stored progress is kept. Reload the current stopwatch before continuing.',
      );
    }
  };
  const askReset = () => {
    if (
      busy.current ||
      notificationRef.current ||
      stopwatch.storageError ||
      !hasCurrent
    ) {
      return;
    }
    showNotification({
      title: 'Reset stopwatch?',
      message:
        'This clears the current unsaved run and title. Your saved sessions stay.',
      icon: 'warning',
      actions: [
        { text: 'Keep session', variant: 'secondary' },
        { text: 'Reset', variant: 'danger', onPress: clearCurrent },
      ],
    });
  };
  const save = () => {
    if (
      busy.current ||
      notificationRef.current ||
      !mounted.current ||
      historyError ||
      stopwatch.storageError ||
      !hasSession ||
      !stopwatch.id
    ) {
      return;
    }
    busy.current = true;
    const captured = Date.now();
    setSaveError(null);
    try {
      const latest = readStopwatchSessions(userId);
      const error = validateStopwatchTitle(
        userId,
        stopwatch.id,
        stopwatch.title,
        latest,
      );
      setSessions(
        latest.sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt)),
      );
      setTitleError(error);
      if (error) {
        busy.current = false;
        return;
      }
      if (running) {
        dispatch(pause({ now: captured }));
      }
      setNow(captured);
      const saved = saveStopwatchSession(userId, {
        id: stopwatch.id,
        userId,
        title: stopwatch.title,
        elapsedMs: getElapsedMilliseconds(stopwatch, captured),
        startedAt: new Date(stopwatch.firstStartedAt!).toISOString(),
        stoppedAt: new Date(
          running
            ? Math.max(captured, stopwatch.firstStartedAt!)
            : stopwatch.stoppedAt!,
        ).toISOString(),
      });
      setSessions(
        saved.sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt)),
      );
      setExpandedId(stopwatch.id);
      Keyboard.dismiss();
      const finish = () => {
        busy.current = false;
        clearCurrent();
      };
      showNotification({
        title: 'Session saved',
        message:
          'Your named stopwatch session is saved on this phone. Find it under Saved sessions.',
        icon: 'success',
        actions: [{ text: 'OK', onPress: finish }],
        onDismiss: finish,
      });
    } catch {
      busy.current = false;
      setSaveError(
        "Couldn't save this session. Your current run and title are kept. Try again.",
      );
    }
  };
  const dateLabel = (value: number | null) =>
    value === null ? 'Not yet' : new Date(value).toLocaleString();
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <Ionicons
            name="arrow-back"
            size={theme.fontSize.title}
            color={theme.colors.text}
            accessible={false}
          />
        </Pressable>
        <Text accessibilityRole="header" style={styles.heading}>
          Stopwatch
        </Text>
      </View>
      <KeyboardAvoidingView behavior="height" style={styles.body}>
        <FlatList<StopwatchSession>
          data={historyError ? [] : sessions}
          keyExtractor={item => item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
          ListHeaderComponent={
            <View style={styles.headerContent}>
              <Text style={styles.explanation}>
                Time a site walk-through or a task, then give the run a title to
                save it.
              </Text>
              {stopwatch.storageError && (
                <View style={styles.history}>
                  <Text accessibilityRole="alert" style={styles.error}>
                    {stopwatch.storageError}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Retry current stopwatch"
                    style={[styles.button, styles.outline]}
                    onPress={() => {
                      dispatch(reloadCurrent());
                      setNow(Date.now());
                      setSaveError(null);
                    }}
                  >
                    <Text style={styles.outlineText}>Try again</Text>
                  </Pressable>
                </View>
              )}
              <View style={styles.card}>
                <View style={styles.symbol}>
                  <Ionicons
                    name="stopwatch-outline"
                    size={theme.size.emptyIcon}
                    color={theme.colors.primary}
                    accessible={false}
                  />
                </View>
                <Text
                  accessibilityLabel="Stopwatch status"
                  style={styles.status}
                >
                  {running ? 'Running' : hasSession ? 'Stopped' : 'Ready'}
                </Text>
                <Text
                  accessibilityLabel={`Elapsed time ${time}`}
                  accessibilityLiveRegion="none"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={styles.time}
                >
                  {time}
                </Text>
                <Text style={styles.units}>Hours : Minutes : Seconds</Text>
                <View style={styles.times}>
                  <Text style={styles.explanation}>Time started</Text>
                  <Text
                    accessibilityLabel={`Time started ${dateLabel(
                      stopwatch.firstStartedAt,
                    )}`}
                    style={styles.date}
                  >
                    {dateLabel(stopwatch.firstStartedAt)}
                  </Text>
                  <Text style={styles.explanation}>Time stopped</Text>
                  <Text
                    accessibilityLabel={`Time stopped ${
                      running ? 'Still running' : dateLabel(stopwatch.stoppedAt)
                    }`}
                    style={styles.date}
                  >
                    {running ? 'Still running' : dateLabel(stopwatch.stoppedAt)}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${action} stopwatch`}
                    accessibilityState={{ disabled: locked }}
                    disabled={locked}
                    onPress={toggle}
                    style={({ pressed }) => [
                      styles.button,
                      styles.actionButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.buttonText}>{action}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Reset stopwatch"
                    accessibilityState={{ disabled: !hasCurrent || locked }}
                    disabled={!hasCurrent || locked}
                    onPress={askReset}
                    style={({ pressed }) => [
                      styles.button,
                      styles.actionButton,
                      styles.outline,
                      (!hasCurrent || locked) && styles.disabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.outlineText}>Reset</Text>
                  </Pressable>
                </View>
                <View style={styles.titleField}>
                  <Text style={styles.label}>
                    Session title{' '}
                    <Text style={styles.explanation}>(required to save)</Text>
                  </Text>
                  <TextInput
                    accessibilityLabel="Session title"
                    placeholder="For example, Block A walk-through"
                    placeholderTextColor={theme.colors.mutedText}
                    value={stopwatch.title}
                    editable={!locked}
                    onChangeText={value => {
                      try {
                        dispatch(setTitle(value));
                        if (titleError) {
                          setTitleError(
                            validateStopwatchTitle(
                              userId,
                              stopwatch.id,
                              value,
                              sessions,
                            ),
                          );
                        }
                        setSaveError(null);
                      } catch {
                        setSaveError(
                          'Your previous title is kept. Reload the current stopwatch before continuing.',
                        );
                      }
                    }}
                    returnKeyType="done"
                    style={[styles.input, titleError && styles.invalidInput]}
                  />
                  {titleError && (
                    <Text accessibilityRole="alert" style={styles.error}>
                      {titleError}
                    </Text>
                  )}
                </View>
                {saveError && (
                  <Text accessibilityRole="alert" style={styles.error}>
                    {saveError}
                  </Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Save session"
                  accessibilityState={{
                    disabled: !hasSession || !!historyError || locked,
                  }}
                  disabled={!hasSession || !!historyError || locked}
                  onPress={save}
                  style={[
                    styles.button,
                    styles.save,
                    (!hasSession || !!historyError || locked) &&
                      styles.disabled,
                  ]}
                >
                  <Text style={styles.buttonText}>Save session</Text>
                </Pressable>
              </View>
              <Text style={styles.explanation}>
                Your current run and title return after restarting the app.
                Running time includes time while the app is closed; a stopped
                run stays stopped. Each person sees only their own current run
                and saved sessions.
              </Text>
              <Text accessibilityRole="header" style={styles.heading}>
                Saved sessions{!historyError ? ` · ${sessions.length}` : ''}
              </Text>
              {historyError && (
                <View style={styles.history}>
                  <Text accessibilityRole="alert" style={styles.error}>
                    {historyError}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Retry saved sessions"
                    onPress={refresh}
                    style={[styles.button, styles.outline]}
                  >
                    <Text style={styles.outlineText}>Try again</Text>
                  </Pressable>
                </View>
              )}
            </View>
          }
          ListEmptyComponent={
            historyError ? undefined : (
              <Text style={styles.explanation}>
                No saved sessions yet. Start timing, add a title, then save your
                first run.
              </Text>
            )
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.title}, ${formatStopwatchTime(
                item.elapsedMs,
              )}, saved session`}
              accessibilityState={{ expanded: expandedId === item.id }}
              onPress={() =>
                setExpandedId(expandedId === item.id ? null : item.id)
              }
              style={styles.history}
            >
              <View style={styles.historyHeading}>
                <View style={styles.historyCopy}>
                  <Text style={styles.label}>{item.title}</Text>
                  <Text style={styles.status}>
                    {formatStopwatchTime(item.elapsedMs)}
                  </Text>
                </View>
                <Ionicons
                  name={expandedId === item.id ? 'chevron-up' : 'chevron-down'}
                  size={theme.fontSize.title}
                  color={theme.colors.primary}
                  accessible={false}
                />
              </View>
              <Text style={styles.explanation}>
                Saved {new Date(item.savedAt).toLocaleString()}
              </Text>
              {expandedId === item.id && (
                <View style={styles.times}>
                  <Text style={styles.date}>
                    Started: {new Date(item.startedAt).toLocaleString()}
                  </Text>
                  <Text style={styles.date}>
                    Stopped: {new Date(item.stoppedAt).toLocaleString()}
                  </Text>
                  <Text selectable style={styles.explanation}>
                    Session ID: {item.id}
                  </Text>
                </View>
              )}
            </Pressable>
          )}
        />
      </KeyboardAvoidingView>
      <NotificationModal
        notification={notification}
        onAction={index => finishNotification(notification, index)}
        onDismiss={() => finishNotification(notification)}
      />
    </SafeAreaView>
  );
};
export default Stopwatch;
