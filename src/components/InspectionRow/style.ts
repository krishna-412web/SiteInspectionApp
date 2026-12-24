import { StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';

export default StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    minHeight: theme.size.touchTarget,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
  },
  photo: {
    flexShrink: 0,
    width: theme.size.touchTarget,
    height: theme.size.touchTarget,
    borderRadius: theme.spacing.xs,
  },
  placeholder: {
    backgroundColor: theme.colors.photoPlaceholder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: { flex: 1, minWidth: 0 },
  site: {
    color: theme.colors.text,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },
  caption: {
    color: theme.colors.mutedText,
    fontSize: theme.fontSize.small,
    marginTop: theme.spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  pill: {
    maxWidth: '100%',
    flexShrink: 1,
    fontSize: theme.fontSize.small,
    borderRadius: theme.radius.round,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    overflow: 'hidden',
  },
  draft: { color: theme.colors.amber, backgroundColor: theme.colors.amberPill },
  submitted: {
    color: theme.colors.green,
    backgroundColor: theme.colors.greenPill,
  },
});
