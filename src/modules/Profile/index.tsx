import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { version } from '../../../package.json';
import NotificationModal from '../../components/NotificationModal';
import { useAuth } from '../../services/Context/AuthContext';
import { theme } from '../../theme/theme';
import styles from './style';

const Profile = () => {
  const { user, signOut } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const confirmationOpen = useRef(false);
  const mounted = useRef(false);
  const name =
    `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || user?.username;
  const image = user?.image.trim();
  const initials =
    `${user?.firstName.trim()[0] ?? ''}${
      user?.lastName.trim()[0] ?? ''
    }`.toUpperCase() ||
    user?.username[0]?.toUpperCase() ||
    '?';

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      confirmationOpen.current = false;
    };
  }, []);

  const logOut = async () => {
    if (busy.current || !mounted.current) {
      return;
    }
    busy.current = true;
    setSubmitting(true);
    setError(null);
    try {
      await signOut();
    } catch {
      if (mounted.current) {
        setError("Couldn't log out. Please try again.");
      }
    } finally {
      busy.current = false;
      if (mounted.current) {
        setSubmitting(false);
      }
    }
  };

  const askToLogOut = () => {
    if (busy.current || confirmationOpen.current || !mounted.current) {
      return;
    }
    confirmationOpen.current = true;
    setConfirming(true);
    setError(null);
  };

  const finishConfirmation = (index?: number) => {
    if (!confirmationOpen.current || !mounted.current) {
      return;
    }
    confirmationOpen.current = false;
    setConfirming(false);
    if (index === 1) {
      return logOut();
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.heading}>
          Profile
        </Text>
        <View style={[styles.card, styles.identity]}>
          <View style={styles.avatar}>
            {image && image !== failedImage ? (
              <Image
                source={{ uri: image }}
                style={styles.avatarImage}
                accessibilityLabel={`${name}'s profile photo`}
                onError={() => setFailedImage(image)}
              />
            ) : (
              <Text
                style={styles.initials}
                accessibilityLabel={`Initials for ${name}`}
              >
                {initials}
              </Text>
            )}
          </View>
          <View style={styles.details}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
        </View>
        <View style={styles.appSection}>
          <Text style={styles.sectionLabel}>APP</Text>
          <View style={[styles.card, styles.appCard]}>
            <View style={[styles.infoRow, styles.divider]}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>{version}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Log in with</Text>
              <Text style={styles.infoValue}>dummyjson.com</Text>
            </View>
          </View>
        </View>
        {error && (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          accessibilityState={{ disabled: submitting, busy: submitting }}
          disabled={submitting}
          onPress={askToLogOut}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          {submitting ? (
            <ActivityIndicator
              color={theme.colors.danger}
              accessibilityLabel="Logging out"
            />
          ) : (
            <>
              <Ionicons
                name="log-out-outline"
                size={theme.fontSize.body}
                color={theme.colors.danger}
                accessible={false}
              />
              <Text style={styles.buttonText}>Log out</Text>
            </>
          )}
        </Pressable>
      </ScrollView>
      <NotificationModal
        notification={
          confirming
            ? {
                title: 'Log out?',
                message:
                  'Your inspections and photos will stay saved on this phone.',
                actions: [
                  { text: 'Cancel', variant: 'secondary' },
                  { text: 'Log out', variant: 'danger' },
                ],
              }
            : null
        }
        onAction={finishConfirmation}
        onDismiss={() => finishConfirmation()}
      />
    </SafeAreaView>
  );
};

export default Profile;
