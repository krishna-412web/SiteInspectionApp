import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { View } from 'react-native';
import { theme } from '../../theme/theme';
import styles from './style';

function Brand() {
  return (
    <View style={styles.logo} accessibilityLabel="SiteCheck logo" accessible>
      <Ionicons
        name="clipboard-outline"
        size={theme.size.brandIcon}
        color={theme.colors.onPrimary}
        accessible={false}
      />
      <Ionicons
        name="checkmark"
        size={theme.fontSize.small}
        color={theme.colors.onPrimary}
        style={styles.tick}
        accessible={false}
      />
    </View>
  );
}

export default Brand;
