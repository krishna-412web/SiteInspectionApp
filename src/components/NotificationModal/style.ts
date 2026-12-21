import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    padding: theme.spacing.section,
  },
  dialog: {
    flexGrow: 0,
    maxHeight: '100%',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  content: { padding: theme.spacing.section, gap: theme.spacing.lg },
  symbol: {
    alignSelf: 'center',
    width: theme.size.brand,
    height: theme.size.brand,
    borderRadius: theme.radius.round,
    backgroundColor: theme.colors.accentSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successSymbol: { backgroundColor: theme.colors.greenPill },
  warningSymbol: { backgroundColor: theme.colors.dangerSurface },
  title: {
    fontSize: theme.fontSize.body,
    color: theme.colors.text,
    fontWeight: '700',
  },
  message: { fontSize: theme.fontSize.small, color: theme.colors.mutedText },
  actions: { gap: theme.spacing.sm },
  row: { flexDirection: 'row' },
  rowButton: { flex: 1 },
  button: {
    minWidth: theme.size.touchTarget,
    minHeight: theme.size.touchTarget,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: theme.colors.primary },
  secondary: { borderWidth: 1, borderColor: theme.colors.primary },
  danger: { backgroundColor: theme.colors.danger },
  buttonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
    textAlign: 'center',
  },
  secondaryText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
    textAlign: 'center',
  },
});
