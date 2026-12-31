import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.lg },
  heading: {
    fontSize: theme.fontSize.title,
    fontWeight: '700',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: theme.fontSize.body,
    color: theme.colors.mutedText,
    marginBottom: theme.spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    minHeight: theme.size.touchTarget,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
  },
  icon: {
    height: theme.size.touchTarget,
    width: theme.size.touchTarget,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.accentSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, gap: theme.spacing.xs },
  title: {
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },
  caption: {
    color: theme.colors.mutedText,
    fontSize: theme.fontSize.small,
    lineHeight: 20,
  },
});
export default styles;
