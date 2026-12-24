import { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { FlashList } from '@shopify/flash-list';
import { useFocusEffect } from '@react-navigation/native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { useInspections } from '../../services/Context/InspectionsContext';
import type {
  MainTabParamList,
  MoreStackParamList,
} from '../../services/Navigation/types';
import type { RootState } from '../../services/Store';
import { useUploadRetry } from '../../services/Store/UploadSync';
import { formatInspectionTime } from '../../handler/Inspection';
import { ROUTES } from '../../preference/StaticVariables';
import { theme } from '../../theme/theme';
import type { Inspection } from '../../types/Inspection';
import styles from './style';

type Props = {
  navigation: CompositeNavigationProp<
    NativeStackNavigationProp<
      MoreStackParamList,
      typeof ROUTES.OFFLINE_DASHBOARD
    >,
    BottomTabNavigationProp<MainTabParamList>
  >;
};
type Row = { key: string; title: string } | { key: string; item: Inspection };
const OfflineDashboard = ({ navigation }: Props) => {
  const { inspections, error, refresh } = useInspections();
  const { online, uploading, saving } = useSelector(
    (state: RootState) => state.inspections,
  );
  const retry = useUploadRetry();
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );
  const submitted = inspections
    .filter(item => item.status === 'submitted')
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const waiting = submitted.filter(item => item.uploadStatus !== 'uploaded');
  const uploaded = submitted.filter(item => item.uploadStatus === 'uploaded');
  const rows: Row[] = [];
  for (const [title, items] of [
    ['Waiting to upload', waiting],
    ['Uploaded', uploaded],
  ] as const) {
    if (items.length) {
      rows.push({ key: title, title });
      items.forEach(item => rows.push({ key: item.id, item }));
    }
  }
  const disabled = online !== true || !!uploading || saving || !!error;
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <Ionicons
            name="arrow-back"
            size={theme.size.brandIcon}
            color={theme.colors.text}
          />
        </Pressable>
        <Text accessibilityRole="header" style={styles.heading}>
          Offline dashboard
        </Text>
      </View>
      <FlashList<Row>
        data={error ? [] : rows}
        keyExtractor={row => row.key}
        getItemType={row => ('title' in row ? 'heading' : 'inspection')}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            <View style={styles.card}>
              <Text style={styles.title}>
                {online === null
                  ? 'Checking connection'
                  : online
                  ? 'Online'
                  : 'Offline'}
              </Text>
              <Text style={styles.caption}>
                {online
                  ? 'Submitted inspections upload while the app is open.'
                  : 'Keep working. Your inspections are saved on this phone.'}
              </Text>
            </View>
            {error ? (
              <View style={styles.card}>
                <Text accessibilityRole="alert" style={styles.error}>
                  {error}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  style={styles.outline}
                  onPress={refresh}
                >
                  <Text style={styles.link}>Try again</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <View style={styles.counts}>
                  <View style={styles.count}>
                    <Text style={styles.waiting}>{waiting.length}</Text>
                    <Text style={styles.caption}>Waiting to upload</Text>
                  </View>
                  <View style={styles.count}>
                    <Text style={styles.uploaded}>{uploaded.length}</Text>
                    <Text style={styles.caption}>Uploaded</Text>
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled }}
                  disabled={disabled}
                  style={[styles.button, disabled && styles.disabled]}
                  onPress={retry}
                >
                  <Text style={styles.buttonText}>
                    {uploading ? 'Uploading…' : 'Retry uploads'}
                  </Text>
                </Pressable>
              </>
            )}
            <Text style={styles.note}>
              Practice upload only. DummyJSON simulates saving a summary; your
              photos stay on this phone.
            </Text>
          </>
        }
        ListEmptyComponent={
          error ? undefined : (
            <Text style={styles.caption}>
              No submitted inspections yet. Drafts stay on your inspection list.
            </Text>
          )
        }
        renderItem={({ item: row }) =>
          'title' in row ? (
            <Text style={styles.group}>{row.title}</Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              style={styles.card}
              onPress={() =>
                navigation.navigate(ROUTES.INSPECTIONS_TAB, {
                  screen: ROUTES.CHECKLIST_FORM,
                  params: { mode: 'preview', id: row.item.id },
                  initial: false,
                })
              }
            >
              <View style={styles.row}>
                <Text style={styles.title}>
                  {row.item.site || 'No site yet'}
                </Text>
                <Text
                  style={
                    row.item.uploadStatus === 'uploaded'
                      ? styles.uploaded
                      : styles.waiting
                  }
                >
                  {uploading?.id === row.item.id &&
                  uploading.userId === row.item.userId
                    ? 'Uploading…'
                    : row.item.uploadStatus === 'uploaded'
                    ? 'Uploaded'
                    : 'Waiting to upload'}
                </Text>
              </View>
              <Text style={styles.caption}>
                {formatInspectionTime(row.item.updatedAt)}
              </Text>
              {row.item.uploadError ? (
                <Text style={styles.error}>{row.item.uploadError}</Text>
              ) : null}
              {row.item.uploadStatus !== 'uploaded' &&
              (!row.item.site.trim() ||
                row.item.safe === null ||
                !row.item.photos.length) ? (
                <Text style={styles.error}>
                  Open and edit this inspection to complete its answers before
                  uploading.
                </Text>
              ) : null}
            </Pressable>
          )
        }
      />
    </SafeAreaView>
  );
};
export default OfflineDashboard;
