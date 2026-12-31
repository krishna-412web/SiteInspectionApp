import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { theme } from '../../theme/theme';
import styles from './style';

export type NotificationAction = {
  key?: string;
  text: string;
  variant?: 'primary' | 'secondary' | 'danger';
  onPress?: () => void | Promise<void>;
};

export type Notification = {
  title: string;
  message: string;
  icon?: 'camera' | 'success' | 'warning' | 'info';
  actions: NotificationAction[];
  onDismiss?: () => void;
};

type Props = {
  notification: Notification | null;
  onAction: (index: number) => void;
  onDismiss: () => void;
};

const icons = {
  camera: 'videocam-off-outline',
  success: 'checkmark-circle-outline',
  warning: 'alert-circle-outline',
  info: 'information-circle-outline',
} as const;

const NotificationModal = ({ notification, onAction, onDismiss }: Props) => {
  if (!notification) {
    return null;
  }
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.overlay}>
        <ScrollView
          accessibilityViewIsModal
          style={styles.dialog}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {notification.icon && (
            <View
              style={[
                styles.symbol,
                notification.icon === 'success' && styles.successSymbol,
                notification.icon === 'warning' && styles.warningSymbol,
              ]}
            >
              <Ionicons
                name={icons[notification.icon]}
                size={theme.size.emptyIcon}
                color={
                  notification.icon === 'warning'
                    ? theme.colors.danger
                    : notification.icon === 'success'
                    ? theme.colors.green
                    : theme.colors.primary
                }
                accessible={false}
              />
            </View>
          )}
          <Text accessibilityRole="header" style={styles.title}>
            {notification.title}
          </Text>
          <Text style={styles.message}>{notification.message}</Text>
          <View
            style={[
              styles.actions,
              notification.actions.length === 2 && styles.row,
            ]}
          >
            {notification.actions.map((action, index) => (
              <Pressable
                key={action.key ?? action.text}
                accessibilityRole="button"
                accessibilityLabel={action.text}
                onPress={() => onAction(index)}
                style={[
                  styles.button,
                  notification.actions.length === 2 && styles.rowButton,
                  action.variant === 'secondary'
                    ? styles.secondary
                    : action.variant === 'danger'
                    ? styles.danger
                    : styles.primary,
                ]}
              >
                <Text
                  style={
                    action.variant === 'secondary'
                      ? styles.secondaryText
                      : styles.buttonText
                  }
                >
                  {action.text}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

export default NotificationModal;
