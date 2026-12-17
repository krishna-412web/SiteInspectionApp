import { useCallback } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import InspectionRow from '../../components/InspectionRow';
import { useAuth } from '../../services/Context/AuthContext';
import { useInspections } from '../../services/Context/InspectionsContext';
import type { MainTabParamList } from '../../services/Navigation/types';
import { ROUTES } from '../../preference/StaticVariables';
import styles from './style';

function Home({
  navigation,
}: BottomTabScreenProps<MainTabParamList, typeof ROUTES.HOME_TAB>) {
  const { user } = useAuth();
  const { inspections, error, refresh } = useInspections();
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );
  const drafts = inspections.filter(item => item.status === 'draft').length;
  const recent = [...inspections]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, 4);
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <FlatList
        data={error ? [] : recent}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <InspectionRow
            inspection={item}
            onPress={() =>
              navigation.navigate(ROUTES.INSPECTIONS_TAB, {
                screen: ROUTES.CHECKLIST_FORM,
                params: {
                  mode: item.status === 'draft' ? 'draft' : 'preview',
                  id: item.id,
                },
                initial: false,
              })
            }
          />
        )}
        ListEmptyComponent={
          error ? undefined : (
            <Text style={styles.caption}>
              No inspections yet. Start a new inspection above.
            </Text>
          )
        }
        ListHeaderComponent={
          <>
            <View style={styles.greeting}>
              <View>
                <Text style={styles.caption}>Good morning,</Text>
                <Text accessibilityRole="header" style={styles.heading}>
                  {user?.firstName}
                </Text>
              </View>
              <Text style={styles.avatar}>
                {user?.firstName[0]}
                {user?.lastName[0]}
              </Text>
            </View>
            {error ? (
              <View style={styles.card}>
                <Text accessibilityRole="alert" style={styles.error}>
                  {error}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={refresh}
                  style={styles.retry}
                >
                  <Text style={styles.link}>Try again</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <View style={styles.counts}>
                  <View style={styles.card}>
                    <Text style={styles.draftCount}>{drafts}</Text>
                    <Text style={styles.caption}>In progress</Text>
                  </View>
                  <View style={styles.card}>
                    <Text style={styles.submittedCount}>
                      {inspections.length - drafts}
                    </Text>
                    <Text style={styles.caption}>Submitted</Text>
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    navigation.navigate(ROUTES.INSPECTIONS_TAB, {
                      screen: ROUTES.CHECKLIST_FORM,
                      params: { mode: 'new' },
                      initial: false,
                    })
                  }
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>+ Start new inspection</Text>
                </Pressable>
                <View style={styles.recent}>
                  <Text style={styles.label}>Recent</Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      navigation.navigate(ROUTES.INSPECTIONS_TAB, {
                        screen: ROUTES.INSPECTION_LIST,
                      })
                    }
                    style={styles.retry}
                  >
                    <Text style={styles.link}>See all</Text>
                  </Pressable>
                </View>
              </>
            )}
          </>
        }
      />
    </SafeAreaView>
  );
}

export default Home;
