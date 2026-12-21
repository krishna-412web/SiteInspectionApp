import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg },
  greeting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.section,
  },
  heading: {
    color: theme.colors.text,
    fontSize: theme.fontSize.title,
    fontWeight: '700',
  },
  caption: { color: theme.colors.mutedText, fontSize: theme.fontSize.small },
  avatar: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.round,
    backgroundColor: theme.colors.accentSurface,
    color: theme.colors.primary,
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    overflow: 'hidden',
  },
  counts: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  card: {
    flex: 1,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    gap: theme.spacing.sm,
  },
  draftCount: {
    color: theme.colors.amber,
    fontSize: theme.fontSize.title,
    fontWeight: '700',
  },
  submittedCount: {
    color: theme.colors.green,
    fontSize: theme.fontSize.title,
    fontWeight: '700',
  },
  button: {
    minHeight: theme.size.touchTarget,
    borderRadius: theme.radius.input,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.sm,
  },
  buttonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.fontSize.body,
    fontWeight: '700',
  },
  recent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
  },
  label: {
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },
  retry: {
    minHeight: theme.size.touchTarget,
    minWidth: theme.size.touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
  },
  link: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.small,
    fontWeight: '600',
  },
  error: { color: theme.colors.danger, fontSize: theme.fontSize.body },
});
