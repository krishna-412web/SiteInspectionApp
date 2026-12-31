import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useInspections } from '../../services/Context/InspectionsContext';
import type { MoreStackParamList } from '../../services/Navigation/types';
import { ROUTES } from '../../preference/StaticVariables';
import { theme } from '../../theme/theme';
import styles from './style';

type Props = NativeStackScreenProps<
  MoreStackParamList,
  typeof ROUTES.MORE_HOME
>;
const More = ({ navigation }: Props) => {
  const { inspections, error } = useInspections();
  const submitted = inspections.filter(item => item.status === 'submitted');
  const waiting = submitted.filter(
    item => item.uploadStatus !== 'uploaded',
  ).length;
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.heading}>
          More
        </Text>
        <Text style={styles.subtitle}>Useful tools for your day on site.</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.card}
          onPress={() => navigation.navigate(ROUTES.OFFLINE_DASHBOARD)}
        >
          <View style={styles.icon}>
            <Ionicons
              name="cloud-upload-outline"
              size={theme.size.brandIcon}
              color={theme.colors.primary}
              accessible={false}
            />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>Offline dashboard</Text>
            <Text style={styles.caption}>
              {error
                ? 'Check your saved inspections'
                : `${waiting} waiting · ${submitted.length - waiting} uploaded`}
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            color={theme.colors.mutedText}
            size={theme.fontSize.title}
            accessible={false}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={styles.card}
          onPress={() => navigation.navigate(ROUTES.STOPWATCH)}
        >
          <View style={styles.icon}>
            <Ionicons
              name="stopwatch-outline"
              size={theme.size.brandIcon}
              color={theme.colors.primary}
              accessible={false}
            />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>Stopwatch</Text>
            <Text style={styles.caption}>
              A simple timer, whenever you need it.
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            color={theme.colors.mutedText}
            size={theme.fontSize.title}
            accessible={false}
          />
        </Pressable>
        <Text style={styles.caption}>
          Inspections and photos stay saved on this phone. Uploading is a
          practice feature using DummyJSON.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};
export default More;
