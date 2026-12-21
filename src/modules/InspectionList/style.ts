import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: theme.colors.background,
  },
  heading: {
    color: theme.colors.text,
    fontSize: theme.fontSize.title,
    fontWeight: '700',
  },
  subtitle: {
    color: theme.colors.mutedText,
    fontSize: theme.fontSize.small,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  group: {
    color: theme.colors.mutedText,
    fontSize: theme.fontSize.small,
    fontWeight: '700',
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  listContent: { paddingBottom: theme.size.listBottomSpace },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.lg,
    padding: theme.spacing.lg,
  },
  symbol: {
    width: theme.size.emptySymbol,
    height: theme.size.emptySymbol,
    borderRadius: theme.radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySymbol: { backgroundColor: theme.colors.accentSurface },
  errorSymbol: { backgroundColor: theme.colors.dangerSurface },
  message: {
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    textAlign: 'center',
  },
  explanation: {
    color: theme.colors.mutedText,
    fontSize: theme.fontSize.small,
    textAlign: 'center',
  },
  button: {
    minHeight: theme.size.touchTarget,
    minWidth: theme.size.touchTarget,
    borderRadius: theme.radius.input,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outline: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  buttonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },
  primaryText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },
  floating: {
    position: 'absolute',
    bottom: theme.spacing.lg,
    right: theme.spacing.lg,
    elevation: 4,
  },
});
