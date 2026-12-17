import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from './style';

function InspectionList() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <Text accessibilityRole="header" style={styles.heading}>
        Inspections
      </Text>
    </SafeAreaView>
  );
}

export default InspectionList;
