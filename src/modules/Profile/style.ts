import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.lg },
  heading: {
    color: theme.colors.text,
    fontSize: theme.fontSize.title,
    fontWeight: '700',
  },
  card: {
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.card,
  },
  name: {
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },
  email: { color: theme.colors.mutedText, fontSize: theme.fontSize.small },
  error: { color: theme.colors.danger, fontSize: theme.fontSize.body },
  button: {
    minHeight: theme.size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.danger,
    borderRadius: theme.radius.input,
    backgroundColor: theme.colors.card,
  },
  buttonText: {
    color: theme.colors.danger,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },
  pressed: { opacity: 0.7 },
});
