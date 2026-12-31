import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import InspectionRow from '../../components/InspectionRow';
import { ROUTES } from '../../preference/StaticVariables';
import { useInspections } from '../../services/Context/InspectionsContext';
import type { InspectionsStackParamList } from '../../services/Navigation/types';
import { theme } from '../../theme/theme';
import { inspectionRows } from './rows';
import styles from './style';

const InspectionList = ({
  navigation,
}: NativeStackScreenProps<
  InspectionsStackParamList,
  typeof ROUTES.INSPECTION_LIST
>) => {
  const { inspections, error, refresh } = useInspections();
  const [refreshing, setRefreshing] = useState(false);
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );
  const drafts = inspections.filter(item => item.status === 'draft').length;
  const newInspection = () => {
    navigation.navigate(ROUTES.CHECKLIST_FORM, { mode: 'new' });
  };
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <Text accessibilityRole="header" style={styles.heading}>
        Inspections
      </Text>
      <Text style={styles.subtitle}>
        {error
          ? "Couldn't read inspections"
          : `${drafts} in progress · ${inspections.length - drafts} submitted`}
      </Text>
      {error || !inspections.length ? (
        <View style={styles.center}>
          <View
            style={[
              styles.symbol,
              error ? styles.errorSymbol : styles.emptySymbol,
            ]}
          >
            <Ionicons
              name={error ? 'alert-circle-outline' : 'document-text-outline'}
              size={theme.size.emptyIcon}
              color={error ? theme.colors.danger : theme.colors.primary}
              accessible={false}
            />
          </View>
          <Text
            accessibilityRole={error ? 'alert' : 'header'}
            style={styles.message}
          >
            {error ?? 'No inspections yet'}
          </Text>
          <Text style={styles.explanation}>
            {error
              ? "The inspections saved on this phone couldn't be read. Try again, and tell your lead if it keeps happening."
              : 'Inspections you start or submit show up here.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={error ? refresh : newInspection}
            style={[styles.button, error && styles.outline]}
          >
            <Text style={error ? styles.primaryText : styles.buttonText}>
              {error ? '↻  Try again' : '+  Start your first inspection'}
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlashList
            data={inspectionRows(inspections)}
            keyExtractor={item => `${item.type}-${item.id}`}
            getItemType={item => item.type}
            refreshing={refreshing}
            onRefresh={onRefresh}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) =>
              item.type === 'heading' ? (
                <Text style={styles.group}>{item.title}</Text>
              ) : (
                <InspectionRow
                  inspection={item.inspection}
                  onPress={() =>
                    navigation.navigate(ROUTES.CHECKLIST_FORM, {
                      mode:
                        item.inspection.status === 'draft'
                          ? 'draft'
                          : 'preview',
                      id: item.inspection.id,
                    })
                  }
                />
              )
            }
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New inspection"
            onPress={newInspection}
            style={[styles.button, styles.floating]}
          >
            <Text style={styles.buttonText}>+ New inspection</Text>
          </Pressable>
        </>
      )}
    </SafeAreaView>
  );
};

export default InspectionList;
