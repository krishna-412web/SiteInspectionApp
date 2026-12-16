import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  screen: {
    flex: 1,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.background,
  },
  heading: {
    color: theme.colors.text,
    fontSize: theme.fontSize.title,
    fontWeight: '700',
  },
  name: {
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
    marginTop: theme.spacing.lg,
  },
});
