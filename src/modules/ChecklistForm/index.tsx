import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePreventRemove } from '@react-navigation/native';
import type { NavigationAction } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { RESULTS } from 'react-native-permissions';
import NotificationModal from '../../components/NotificationModal';
import StopwatchPicker from '../../components/StopwatchPicker';
import type { StopwatchPickerState } from '../../components/StopwatchPicker';
import { durationInput, parseDurationInput } from '../../handler/Duration';
import type { DurationInput } from '../../handler/Duration';
import { readStopwatchSessions } from '../../handler/Stopwatch';
import { formatStopwatchTime } from '../Stopwatch/stopwatchSlice';
import type { Notification } from '../../components/NotificationModal';
import {
  createInspection,
  formatInspectionTime,
  readInspections,
  readSavedInspections,
  validateInspection,
} from '../../handler/Inspection';
import type {
  InspectionAction,
  InspectionProblem,
} from '../../handler/Inspection';
import { askCameraPermission } from '../../handler/Permission';
import { deletePhoto, savePhotos } from '../../handler/Photo';
import { ROUTES } from '../../preference/StaticVariables';
import { useAuth } from '../../services/Context/AuthContext';
import { useInspections } from '../../services/Context/InspectionsContext';
import type { InspectionsStackParamList } from '../../services/Navigation/types';
import { theme } from '../../theme/theme';
import type { Inspection } from '../../types/Inspection';
import styles from './style';

type Props = NativeStackScreenProps<
  InspectionsStackParamList,
  typeof ROUTES.CHECKLIST_FORM
>;

const ChecklistForm = ({ route, navigation }: Props) => {
  const { user } = useAuth();
  const { getInspection, saveInspection } = useInspections();
  const userId = user!.id;
  const mode = route.params.mode;
  const readOnly = mode === 'preview';
  const [initial] = useState(() => {
    try {
      const record =
        route.params.mode === 'new'
          ? createInspection(userId)
          : getInspection(route.params.id);
      if (
        (route.params.mode === 'draft' && record.status !== 'draft') ||
        ((route.params.mode === 'edit' || route.params.mode === 'preview') &&
          record.status !== 'submitted')
      ) {
        throw new Error('Inspection mode does not match.');
      }
      return { record, error: null };
    } catch {
      return {
        record: createInspection(userId),
        error: "Couldn't open this inspection. Go back and try again.",
      };
    }
  });
  const [inspection, setInspection] = useState(initial.record);
  const [duration, setDuration] = useState(() =>
    durationInput(initial.record.timeTakenSeconds),
  );
  const baseline = useRef(initial.record);
  const current = useRef(initial.record);
  const imported = useRef(new Set<string>());
  const mounted = useRef(false);
  const busy = useRef(false);
  const allowExit = useRef(false);
  const [working, setWorking] = useState(false);
  const [problems, setProblems] = useState<InspectionProblem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const notificationRef = useRef<Notification | null>(null);
  const [picker, setPicker] = useState<StopwatchPickerState | null>(null);
  const pickerRef = useRef<StopwatchPickerState | null>(null);
  const validationAction = useRef<InspectionAction>('submit');
  const dirty =
    inspection.site !== baseline.current.site ||
    inspection.safe !== baseline.current.safe ||
    inspection.timeTakenSeconds !== baseline.current.timeTakenSeconds ||
    JSON.stringify(inspection.photos) !==
      JSON.stringify(baseline.current.photos);

  useEffect(() => {
    mounted.current = true;
    const pendingPhotos = imported.current;
    return () => {
      mounted.current = false;
      notificationRef.current = null;
      pickerRef.current = null;
      Promise.allSettled(
        [...pendingPhotos].map(path => deletePhoto(path, userId)),
      );
    };
  }, [userId]);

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

  const change = (next: Inspection) => {
    current.current = next;
    setInspection(next);
    setError(null);
    setProblems(items => {
      if (!items.length) {
        return items;
      }
      const remaining = validateInspection(next, validationAction.current);
      return items.filter(problem =>
        remaining.some(item => item.field === problem.field),
      );
    });
  };

  const changeDuration = (next: DurationInput) => {
    if (
      readOnly ||
      busy.current ||
      notificationRef.current ||
      pickerRef.current ||
      !mounted.current
    ) {
      return;
    }
    setDuration(next);
    change({ ...current.current, timeTakenSeconds: parseDurationInput(next) });
  };
  const closePicker = (expected: StopwatchPickerState | null) => {
    if (!expected || pickerRef.current !== expected || !mounted.current) {
      return;
    }
    pickerRef.current = null;
    setPicker(null);
  };
  const chooseStopwatch = () => {
    if (
      readOnly ||
      busy.current ||
      notificationRef.current ||
      pickerRef.current ||
      !mounted.current
    ) {
      return;
    }
    Keyboard.dismiss();
    let next: StopwatchPickerState;
    try {
      next = {
        sessions: readStopwatchSessions(userId).sort(
          (a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt),
        ),
        error: null,
      };
    } catch {
      next = {
        sessions: [],
        error:
          "Couldn't read stopwatch sessions. Try again or enter the time manually.",
      };
    }
    pickerRef.current = next;
    setPicker(next);
  };
  const selectStopwatch = (
    expected: StopwatchPickerState | null,
    id: string,
  ) => {
    if (
      !expected ||
      pickerRef.current !== expected ||
      readOnly ||
      busy.current ||
      notificationRef.current ||
      !mounted.current
    ) {
      return;
    }
    try {
      const session = readStopwatchSessions(userId).find(
        item => item.id === id,
      );
      if (!session) {
        throw new Error('Saved stopwatch session no longer exists.');
      }
      closePicker(expected);
      changeDuration(durationInput(Math.floor(session.elapsedMs / 1000)));
    } catch {
      const next = {
        sessions: [],
        error:
          "Couldn't use that saved time. Try again or enter the time manually.",
      };
      pickerRef.current = next;
      setPicker(next);
    }
  };

  const save = async (
    action: InspectionAction,
    exitAction?: NavigationAction,
  ) => {
    if (
      busy.current ||
      notificationRef.current ||
      pickerRef.current ||
      readOnly ||
      initial.error
    ) {
      return;
    }
    validationAction.current = action;
    const found = validateInspection(current.current, action);
    setProblems(found);
    setError(null);
    if (found.length) {
      return;
    }
    busy.current = true;
    setWorking(true);
    let saved: Inspection;
    const previousPhotos = baseline.current.photos;
    const pendingPhotos = [...imported.current];
    imported.current.clear();
    try {
      saved = await saveInspection(current.current, action);
    } catch {
      busy.current = false;
      if (!mounted.current) {
        try {
          const retained = new Set(
            readSavedInspections().flatMap(item => item.photos),
          );
          await Promise.allSettled(
            pendingPhotos
              .filter(path => !retained.has(path))
              .map(path => deletePhoto(path, userId)),
          );
        } catch {
          /* Keep files when durable ownership cannot be checked. */
        }
        return;
      }
      pendingPhotos.forEach(path => imported.current.add(path));
      setWorking(false);
      setError(
        "Couldn't save this inspection. Your changes are still here. Try again.",
      );
      return;
    }
    baseline.current = saved;
    current.current = saved;
    imported.current.clear();
    if (mounted.current) {
      setInspection(saved);
    }
    let cleanupFailed = false;
    try {
      const retained = new Set(
        readInspections(userId).flatMap(item => item.photos),
      );
      const results = await Promise.allSettled(
        previousPhotos
          .filter(path => !retained.has(path))
          .map(path => deletePhoto(path, userId)),
      );
      cleanupFailed = results.some(result => result.status === 'rejected');
    } catch {
      cleanupFailed = true;
    }
    if (!mounted.current) {
      busy.current = false;
      return;
    }
    setWorking(false);
    const finishSave = () => {
      busy.current = false;
      if (action === 'edit') {
        navigation.setParams({ mode: 'preview', id: saved.id });
      } else {
        allowExit.current = true;
        if (exitAction) {
          navigation.dispatch(exitAction);
        } else {
          navigation.popTo(ROUTES.INSPECTION_LIST);
        }
      }
    };
    let uploaded = false;
    let statusUnreadable = false;
    if (action !== 'draft') {
      try {
        uploaded =
          readInspections(userId).find(item => item.id === saved.id)
            ?.uploadStatus === 'uploaded';
      } catch {
        statusUnreadable = true;
      }
    }
    showNotification({
      title:
        action === 'draft'
          ? 'Draft saved'
          : action === 'submit'
          ? 'Inspection submitted'
          : 'Changes saved',
      message: cleanupFailed
        ? "Your inspection was saved, but an unused photo file couldn't be removed."
        : statusUnreadable
        ? "Saved on this phone, but we couldn't confirm the upload status. Check the Offline dashboard when it can be read again."
        : action === 'draft'
        ? 'Your inspection is saved on this phone.'
        : uploaded
        ? 'Saved on this phone. The practice upload was acknowledged. Your photos stay on this phone.'
        : 'Saved on this phone and queued for upload. We will upload it when your phone is online and this app is open.',
      icon:
        cleanupFailed || statusUnreadable
          ? 'warning'
          : action === 'draft' || uploaded
          ? 'success'
          : 'info',
      actions: [{ text: 'OK', onPress: finishSave }],
      onDismiss: finishSave,
    });
  };

  const discard = async (action: NavigationAction) => {
    if (busy.current) {
      return;
    }
    busy.current = true;
    setWorking(true);
    const results = await Promise.allSettled(
      [...imported.current].map(path => deletePhoto(path, userId)),
    );
    busy.current = false;
    if (!mounted.current) {
      return;
    }
    setWorking(false);
    if (results.some(result => result.status === 'rejected')) {
      setError("Couldn't discard an added photo. Try again.");
      return;
    }
    imported.current.clear();
    allowExit.current = true;
    navigation.dispatch(action);
  };

  usePreventRemove(!readOnly && (dirty || working), ({ data }) => {
    if (allowExit.current) {
      navigation.dispatch(data.action);
      return;
    }
    if (notificationRef.current || pickerRef.current) {
      return;
    }
    if (busy.current) {
      showNotification({
        title: 'Please wait',
        message: 'Finish the current photo or save action before leaving.',
        actions: [{ text: 'OK' }],
      });
      return;
    }
    if (mode === 'edit') {
      showNotification({
        title: 'Discard changes?',
        message: 'The submitted inspection will stay as it was.',
        actions: [
          { text: 'Keep editing', variant: 'secondary' },
          {
            text: 'Discard',
            variant: 'danger',
            onPress: () => discard(data.action),
          },
        ],
      });
    } else {
      showNotification({
        title: 'Save this inspection?',
        message: 'Save your progress or discard these changes.',
        actions: [
          { text: 'Keep editing', variant: 'secondary' },
          {
            text: 'Discard',
            variant: 'danger',
            onPress: () => discard(data.action),
          },
          { text: 'Save as draft', onPress: () => save('draft', data.action) },
        ],
      });
    }
  });

  const addPhotos = async (source: 'camera' | 'gallery') => {
    if (
      busy.current ||
      notificationRef.current ||
      pickerRef.current ||
      readOnly
    ) {
      return;
    }
    busy.current = true;
    setWorking(true);
    setError(null);
    try {
      if (source === 'camera') {
        const permission = await askCameraPermission();
        if (!mounted.current) {
          return;
        }
        if (permission !== RESULTS.GRANTED) {
          if (permission === RESULTS.BLOCKED) {
            showNotification({
              title: 'Camera is turned off',
              message:
                "SiteCheck needs the camera to take inspection photos. You can turn it on in your phone's Settings. You can still pick photos from the gallery.",
              icon: 'camera',
              actions: [
                { text: 'Not now', variant: 'secondary' },
                {
                  text: 'Open settings',
                  onPress: async () => {
                    try {
                      await Linking.openSettings();
                    } catch {
                      if (mounted.current) {
                        setError(
                          "Couldn't open Settings. Please open your phone's Settings manually.",
                        );
                      }
                    }
                  },
                },
              ],
            });
          } else if (permission === RESULTS.UNAVAILABLE) {
            setError(
              'The camera is unavailable. You can choose photos from the gallery.',
            );
          }
          return;
        }
      }
      const response = await (source === 'camera'
        ? launchCamera({ mediaType: 'photo', saveToPhotos: false })
        : launchImageLibrary({ mediaType: 'photo', selectionLimit: 0 }));
      if (!mounted.current || response.didCancel) {
        return;
      }
      if (response.errorCode || !response.assets?.length) {
        throw new Error('Photo picker failed.');
      }
      const paths = await savePhotos(response.assets, userId);
      if (!mounted.current) {
        await Promise.allSettled(paths.map(path => deletePhoto(path, userId)));
        return;
      }
      paths.forEach(path => imported.current.add(path));
      change({
        ...current.current,
        photos: [...current.current.photos, ...paths],
      });
    } catch {
      if (mounted.current) {
        setError("Couldn't add your photos. Please try again.");
      }
    } finally {
      busy.current = false;
      if (mounted.current) {
        setWorking(false);
      }
    }
  };

  const removePhoto = (path: string) => {
    if (
      busy.current ||
      notificationRef.current ||
      pickerRef.current ||
      readOnly
    ) {
      return;
    }
    showNotification({
      title: 'Remove this photo?',
      message: 'Remove it from this inspection?',
      actions: [
        { text: 'Cancel', variant: 'secondary' },
        {
          text: 'Remove',
          variant: 'danger',
          onPress: async () => {
            if (busy.current || !mounted.current) {
              return;
            }
            busy.current = true;
            setWorking(true);
            try {
              if (imported.current.has(path)) {
                await deletePhoto(path, userId);
                imported.current.delete(path);
              }
              if (mounted.current) {
                change({
                  ...current.current,
                  photos: current.current.photos.filter(
                    photo => photo !== path,
                  ),
                });
              }
            } catch {
              if (mounted.current) {
                setError("Couldn't remove this photo. Try again.");
              }
            } finally {
              busy.current = false;
              if (mounted.current) {
                setWorking(false);
              }
            }
          },
        },
      ],
    });
  };

  const fieldError = (field: InspectionProblem['field']) => {
    const message = problems.find(problem => problem.field === field)?.message;
    return message ? (
      <Text accessibilityRole="alert" style={styles.fieldError}>
        ⓘ {message}
      </Text>
    ) : null;
  };
  const title =
    mode === 'new'
      ? 'New inspection'
      : mode === 'draft'
      ? 'Continue inspection'
      : mode === 'edit'
      ? 'Edit inspection'
      : 'Inspection';
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          disabled={working}
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <Ionicons
            name="arrow-back"
            size={theme.size.brandIcon}
            color={theme.colors.text}
            accessible={false}
          />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {readOnly && <Text style={styles.submitted}>Submitted</Text>}
      </View>
      {initial.error ? (
        <View style={styles.content}>
          <Text accessibilityRole="alert" style={styles.fieldError}>
            {initial.error}
          </Text>
        </View>
      ) : (
        <>
          <KeyboardAvoidingView behavior="height" style={styles.body}>
            <ScrollView
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
            >
              {mode !== 'new' && (
                <Text style={styles.caption}>
                  {inspection.status === 'draft'
                    ? `In progress · last saved ${formatInspectionTime(
                        inspection.updatedAt,
                      )}`
                    : `Submitted ${formatInspectionTime(
                        inspection.submittedAt!,
                      )} · ${readOnly ? 'read only' : 'editing'}`}
                </Text>
              )}
              {problems.length > 0 && (
                <View accessibilityRole="alert" style={styles.errorBox}>
                  <Text style={styles.errorTitle}>
                    {problems.some(problem => problem.field === 'form')
                      ? 'Add something before saving a draft'
                      : `ⓘ ${problems.length} ${
                          problems.length === 1 ? 'thing' : 'things'
                        } to fix before you can ${
                          mode === 'edit'
                            ? 'save changes'
                            : validationAction.current === 'draft'
                            ? 'save a draft'
                            : 'submit'
                        }`}
                  </Text>
                  <Text style={styles.caption}>
                    {problems.find(problem => problem.field === 'form')
                      ?.message ??
                      (validationAction.current === 'draft'
                        ? 'Time taken is optional. Check the highlighted duration or clear it before saving.'
                        : 'Check the highlighted fields. Site, Yes/No and a photo are required; time taken is optional.')}
                  </Text>
                </View>
              )}
              {error && (
                <Text accessibilityRole="alert" style={styles.fieldError}>
                  {error}
                </Text>
              )}
              <View
                style={[
                  styles.card,
                  problems.some(problem => problem.field === 'site') &&
                    styles.errorBorder,
                ]}
              >
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Site</Text>
                  {!readOnly && <Text style={styles.required}>Required</Text>}
                </View>
                <TextInput
                  accessibilityLabel="Site"
                  value={inspection.site}
                  editable={!readOnly && !working}
                  placeholder="For example Block A, Level 2"
                  placeholderTextColor={theme.colors.mutedText}
                  onChangeText={site => change({ ...current.current, site })}
                  style={[
                    styles.input,
                    readOnly && styles.readOnly,
                    problems.some(problem => problem.field === 'site') &&
                      styles.errorBorder,
                  ]}
                />
                {fieldError('site')}
              </View>
              <View
                style={[
                  styles.card,
                  problems.some(problem => problem.field === 'safe') &&
                    styles.errorBorder,
                ]}
              >
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Is the site safe?</Text>
                  {!readOnly && <Text style={styles.required}>Required</Text>}
                </View>
                <View accessibilityRole="radiogroup" style={styles.row}>
                  {[true, false].map(safe => (
                    <Pressable
                      key={String(safe)}
                      accessibilityRole="radio"
                      accessibilityLabel={safe ? 'Yes' : 'No'}
                      accessibilityState={{
                        checked: inspection.safe === safe,
                        disabled: readOnly || working,
                      }}
                      disabled={readOnly || working}
                      onPress={() => change({ ...current.current, safe })}
                      style={[
                        styles.choice,
                        inspection.safe === safe && styles.selected,
                      ]}
                    >
                      <Text
                        style={
                          inspection.safe === safe
                            ? styles.primaryText
                            : [styles.text, readOnly && styles.muted]
                        }
                      >
                        {inspection.safe === safe ? '✓ ' : ''}
                        {safe ? 'Yes' : 'No'}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                {fieldError('safe')}
              </View>
              <View
                style={[
                  styles.card,
                  problems.some(problem => problem.field === 'photos') &&
                    styles.errorBorder,
                ]}
              >
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Photos</Text>
                  {!readOnly && <Text style={styles.required}>Required</Text>}
                </View>
                <Text style={styles.caption}>
                  {readOnly
                    ? 'Photos of the site'
                    : 'At least one photo of the site'}
                </Text>
                {inspection.photos.length > 0 && (
                  <ScrollView
                    horizontal
                    keyboardShouldPersistTaps="handled"
                    showsHorizontalScrollIndicator
                    accessibilityLabel="Inspection photos"
                  >
                    <View style={styles.photoRow}>
                      {inspection.photos.map((path, index) => (
                        <View key={path} style={styles.thumbnail}>
                          <Image
                            source={{ uri: `file://${path}` }}
                            style={styles.image}
                            accessibilityLabel={`Inspection photo ${index + 1}`}
                          />
                          {!readOnly && (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Remove photo ${index + 1}`}
                              hitSlop={theme.spacing.sm}
                              disabled={working}
                              onPress={() => removePhoto(path)}
                              style={styles.remove}
                            >
                              <Ionicons
                                name="close-circle"
                                size={theme.size.brandIcon}
                                color={theme.colors.text}
                                accessible={false}
                              />
                            </Pressable>
                          )}
                        </View>
                      ))}
                    </View>
                  </ScrollView>
                )}
                {!readOnly && (
                  <View style={styles.row}>
                    <Pressable
                      accessibilityRole="button"
                      disabled={working}
                      onPress={() => addPhotos('camera')}
                      style={styles.secondary}
                    >
                      <Ionicons
                        name="camera-outline"
                        size={theme.size.brandIcon}
                        color={theme.colors.primary}
                        accessible={false}
                      />
                      <Text style={styles.primaryText}>Take photo</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      disabled={working}
                      onPress={() => addPhotos('gallery')}
                      style={styles.secondary}
                    >
                      <Ionicons
                        name="images-outline"
                        size={theme.size.brandIcon}
                        color={theme.colors.primary}
                        accessible={false}
                      />
                      <Text style={styles.primaryText}>From gallery</Text>
                    </Pressable>
                  </View>
                )}
                {inspection.photos.length > 0 && (
                  <Text style={styles.caption}>
                    {inspection.photos.length} photos. Scroll sideways to see
                    them all.{readOnly ? '' : ' New ones are added to the end.'}
                  </Text>
                )}
                {fieldError('photos')}
              </View>
              <View
                style={[
                  styles.card,
                  problems.some(problem => problem.field === 'timeTaken') &&
                    styles.errorBorder,
                ]}
              >
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Time taken</Text>
                  <Text style={styles.caption}>Optional</Text>
                </View>
                {readOnly ? (
                  <Text
                    accessibilityLabel="Recorded time taken"
                    style={styles.label}
                  >
                    {inspection.timeTakenSeconds === undefined
                      ? 'Not recorded'
                      : formatStopwatchTime(inspection.timeTakenSeconds * 1000)}
                  </Text>
                ) : (
                  <>
                    <Text style={styles.caption}>
                      Enter a duration or copy one of your saved stopwatch
                      sessions.
                    </Text>
                    <View style={styles.durationRow}>
                      {(['hours', 'minutes', 'seconds'] as const).map(unit => (
                        <View key={unit} style={styles.durationPart}>
                          <Text style={styles.caption}>
                            {unit === 'hours'
                              ? 'Hours'
                              : unit === 'minutes'
                              ? 'Minutes'
                              : 'Seconds'}
                          </Text>
                          <TextInput
                            accessibilityLabel={`Time taken ${unit}`}
                            value={duration[unit]}
                            onChangeText={value =>
                              changeDuration({ ...duration, [unit]: value })
                            }
                            editable={!working}
                            keyboardType="number-pad"
                            maxLength={unit === 'hours' ? 9 : 2}
                            placeholder="0"
                            placeholderTextColor={theme.colors.mutedText}
                            style={[
                              styles.input,
                              problems.some(
                                problem => problem.field === 'timeTaken',
                              ) && styles.errorBorder,
                            ]}
                          />
                        </View>
                      ))}
                    </View>
                    {fieldError('timeTaken')}
                    <View style={styles.row}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Use saved stopwatch"
                        disabled={working}
                        style={styles.secondary}
                        onPress={chooseStopwatch}
                      >
                        <Text style={styles.primaryText}>
                          Use saved stopwatch
                        </Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Clear time taken"
                        disabled={working}
                        style={styles.secondary}
                        onPress={() => changeDuration(durationInput())}
                      >
                        <Text style={styles.primaryText}>Clear</Text>
                      </Pressable>
                    </View>
                  </>
                )}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
          <View style={[styles.footer, working && styles.disabled]}>
            {working && (
              <ActivityIndicator
                color={theme.colors.primary}
                accessibilityLabel="Saving or updating photos"
              />
            )}
            <View style={styles.row}>
              {readOnly ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    navigation.setParams({ mode: 'edit', id: inspection.id })
                  }
                  style={styles.primary}
                >
                  <Text style={styles.buttonText}>Edit</Text>
                </Pressable>
              ) : mode === 'edit' ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={working}
                  onPress={() => save('edit')}
                  style={styles.primary}
                >
                  <Text style={styles.buttonText}>Save changes</Text>
                </Pressable>
              ) : (
                <>
                  <Pressable
                    accessibilityRole="button"
                    disabled={working}
                    onPress={() => save('draft')}
                    style={styles.secondary}
                  >
                    <Text style={styles.primaryText}>Save as draft</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={working}
                    onPress={() => save('submit')}
                    style={styles.primary}
                  >
                    <Text style={styles.buttonText}>Submit</Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        </>
      )}
      <StopwatchPicker
        picker={picker}
        onSelect={id => selectStopwatch(picker, id)}
        onClose={() => closePicker(picker)}
        onRetry={() => {
          if (picker && pickerRef.current === picker && mounted.current) {
            closePicker(picker);
            chooseStopwatch();
          }
        }}
      />
      <NotificationModal
        notification={notification}
        onAction={index => finishNotification(notification, index)}
        onDismiss={() => finishNotification(notification)}
      />
    </SafeAreaView>
  );
};

export default ChecklistForm;
