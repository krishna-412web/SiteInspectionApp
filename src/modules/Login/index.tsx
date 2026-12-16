import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { SafeAreaView } from 'react-native-safe-area-context';
import Brand from '../../components/Brand';
import {
  isConnectionError,
  isInvalidCredentialsError,
  loginUser,
} from '../../services/Api';
import { useAuth } from '../../services/Context/AuthContext';
import { theme } from '../../theme/theme';
import styles from './style';

function Login() {
  const { signIn, restoreError } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [usernameError, setUsernameError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const busy = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function submit() {
    if (busy.current || !mounted.current) {
      return;
    }
    const missingUsername = !username.trim();
    const missingPassword = !password.trim();
    setUsernameError(missingUsername);
    setPasswordError(missingPassword);
    setError(null);
    if (missingUsername || missingPassword) {
      return;
    }
    busy.current = true;
    setSubmitting(true);
    let savingSession = false;
    try {
      const { accessToken, ...user } = await loginUser(
        username.trim(),
        password,
      );
      if (!mounted.current) {
        return;
      }
      savingSession = true;
      await signIn(user, accessToken);
      if (mounted.current) {
        setPassword('');
        setShowPassword(false);
        Keyboard.dismiss();
      }
    } catch (cause) {
      if (mounted.current) {
        setError(
          savingSession
            ? "Couldn't save your login. Please try again."
            : isInvalidCredentialsError(cause)
            ? 'Username or password is wrong'
            : isConnectionError(cause)
            ? "Can't reach the server. Check your internet connection."
            : "Couldn't log in. Please try again.",
        );
      }
    } finally {
      busy.current = false;
      if (mounted.current) {
        setSubmitting(false);
      }
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <View style={styles.intro}>
              <Brand />
              <Text accessibilityRole="header" style={styles.heading}>
                SiteCheck
              </Text>
              <Text style={styles.description}>
                Log in to start your inspections
              </Text>
            </View>
            {(error || restoreError) && (
              <View style={styles.errorBox} accessibilityRole="alert">
                <Ionicons
                  name="alert-circle-outline"
                  size={theme.fontSize.body}
                  color={theme.colors.danger}
                  accessible={false}
                />
                <View style={styles.errorContent}>
                  <Text style={styles.error}>{error || restoreError}</Text>
                  {error === 'Username or password is wrong' ? (
                    <Text style={styles.errorDetail}>
                      Check them and try again.
                    </Text>
                  ) : null}
                </View>
              </View>
            )}
            <View style={styles.field}>
              <Text style={styles.label}>Username</Text>
              <TextInput
                accessibilityLabel="Username"
                accessibilityState={{ disabled: submitting }}
                value={username}
                onChangeText={value => {
                  setUsername(value);
                  setUsernameError(false);
                  setError(null);
                }}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                placeholder="emilys"
                placeholderTextColor={theme.colors.mutedText}
                editable={!submitting}
                style={[styles.input, usernameError && styles.invalidInput]}
              />
              {usernameError && (
                <Text accessibilityRole="alert" style={styles.error}>
                  Enter your username
                </Text>
              )}
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View
                style={[
                  styles.passwordField,
                  passwordError && styles.invalidInput,
                ]}
              >
                <TextInput
                  accessibilityLabel="Password"
                  accessibilityState={{ disabled: submitting }}
                  value={password}
                  onChangeText={value => {
                    setPassword(value);
                    setPasswordError(false);
                    setError(null);
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="current-password"
                  placeholder="Your password"
                  placeholderTextColor={theme.colors.mutedText}
                  editable={!submitting}
                  returnKeyType="go"
                  onSubmitEditing={submit}
                  style={styles.passwordInput}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  accessibilityState={{ disabled: submitting }}
                  disabled={submitting}
                  onPress={() => setShowPassword(current => !current)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={theme.fontSize.title}
                    color={theme.colors.mutedText}
                    accessible={false}
                  />
                </Pressable>
              </View>
              {passwordError && (
                <Text accessibilityRole="alert" style={styles.error}>
                  Enter your password
                </Text>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Log in"
              accessibilityState={{ disabled: submitting, busy: submitting }}
              disabled={submitting}
              onPress={submit}
              style={({ pressed }) => [
                styles.button,
                submitting && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              {submitting ? (
                <ActivityIndicator
                  accessibilityLabel="Logging in"
                  color={theme.colors.onPrimary}
                />
              ) : (
                <Text style={styles.buttonText}>Log in</Text>
              )}
            </Pressable>
          </View>
          <Text style={styles.practice}>
            Practice users: dummyjson.com/users, for example emilys /
            emilyspass.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default Login;
