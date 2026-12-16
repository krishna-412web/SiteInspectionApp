import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  logo: {
    width: theme.size.touchTarget,
    height: theme.size.touchTarget,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
