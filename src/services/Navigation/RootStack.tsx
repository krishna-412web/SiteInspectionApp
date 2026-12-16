import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Brand from '../../components/Brand';
import Login from '../../modules/Login';
import StaticVariables, { ROUTES } from '../../preference/StaticVariables';
import { theme } from '../../theme/theme';
import { useAuth } from '../Context/AuthContext';
import TabStack from './TabStack';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootStack() {
  const { user, isRestoring } = useAuth();
  if (isRestoring) {
    return (
      <View style={styles.loading} accessibilityLabel="Restoring your session">
        <Brand />
        <Text style={styles.title}>SiteCheck</Text>
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
          accessibilityLabel="Checking saved login"
        />
      </View>
    );
  }
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen
          name={StaticVariables.PAGE_MAIN_TABS}
          component={TabStack}
        />
      ) : (
        <Stack.Screen name={ROUTES.LOGIN} component={Login} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.lg,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.fontSize.title,
    fontWeight: '700',
  },
});

export default RootStack;
