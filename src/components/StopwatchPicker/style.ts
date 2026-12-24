import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.section,
  },
  dialog: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    overflow: 'hidden',
  },
  header: { flexGrow: 0, flexShrink: 1 },
  headerContent: { padding: theme.spacing.lg, gap: theme.spacing.sm },
  title: {
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
    fontWeight: '700',
  },
  message: { color: theme.colors.mutedText, fontSize: theme.fontSize.small },
  error: { color: theme.colors.danger, fontSize: theme.fontSize.small },
  list: { flexShrink: 1, minHeight: 0 },
  session: {
    minWidth: theme.size.touchTarget,
    minHeight: theme.size.touchTarget,
    padding: theme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sessionText: { flex: 1, gap: theme.spacing.xs },
  duration: { color: theme.colors.primary, fontSize: theme.fontSize.small },
  footer: { padding: theme.spacing.lg, flexShrink: 0 },
  button: {
    minWidth: theme.size.touchTarget,
    minHeight: theme.size.touchTarget,
    padding: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: theme.radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
    textAlign: 'center',
  },
});
