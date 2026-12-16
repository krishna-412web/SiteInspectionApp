import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  tick: {
    position: 'absolute',
    transform: [{ translateY: theme.spacing.xs / 2 }],
  },
  logo: {
    width: theme.size.brand,
    height: theme.size.brand,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
