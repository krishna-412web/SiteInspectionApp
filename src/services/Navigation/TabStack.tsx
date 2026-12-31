import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { InspectionsProvider } from '../Context/InspectionsContext';
import { useAuth } from '../Context/AuthContext';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import Home from '../../modules/Home';
import Profile from '../../modules/Profile';
import { ROUTES } from '../../preference/StaticVariables';
import { theme } from '../../theme/theme';
import InspectionsStack from './InspectionsStack';
import MoreStack from './MoreStack';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const homeOptions: BottomTabNavigationOptions = {
  title: 'Home',
  tabBarAccessibilityLabel: 'Home tab',
  tabBarIcon: ({ color, size }) => (
    <Ionicons
      name="home-outline"
      color={color}
      size={size}
      accessible={false}
    />
  ),
};

const inspectionsOptions: BottomTabNavigationOptions = {
  title: 'Inspections',
  tabBarAccessibilityLabel: 'Inspections tab',
  tabBarIcon: ({ color, size }) => (
    <Ionicons
      name="clipboard-outline"
      color={color}
      size={size}
      accessible={false}
    />
  ),
};

const profileOptions: BottomTabNavigationOptions = {
  title: 'Profile',
  tabBarAccessibilityLabel: 'Profile tab',
  tabBarIcon: ({ color, size }) => (
    <Ionicons
      name="person-outline"
      color={color}
      size={size}
      accessible={false}
    />
  ),
};

const moreOptions: BottomTabNavigationOptions = {
  title: 'More',
  tabBarAccessibilityLabel: 'More tab',
  tabBarIcon: ({ color, size }) => (
    <Ionicons
      name="grid-outline"
      color={color}
      size={size}
      accessible={false}
    />
  ),
};

function TabStack() {
  const { user } = useAuth();
  return (
    <InspectionsProvider key={user?.id}>
      <Tab.Navigator
        initialRouteName={ROUTES.HOME_TAB}
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.mutedText,
          tabBarStyle: {
            backgroundColor: theme.colors.card,
            borderTopColor: theme.colors.border,
            display:
              (route.name === ROUTES.INSPECTIONS_TAB &&
                getFocusedRouteNameFromRoute(route) ===
                  ROUTES.CHECKLIST_FORM) ||
              (route.name === ROUTES.MORE_TAB &&
                [ROUTES.OFFLINE_DASHBOARD, ROUTES.STOPWATCH].includes(
                  getFocusedRouteNameFromRoute(route) as
                    | typeof ROUTES.OFFLINE_DASHBOARD
                    | typeof ROUTES.STOPWATCH,
                ))
                ? 'none'
                : 'flex',
          },
          tabBarItemStyle: {
            minHeight: theme.size.touchTarget,
            minWidth: theme.size.touchTarget,
          },
        })}
      >
        <Tab.Screen
          name={ROUTES.HOME_TAB}
          component={Home}
          options={homeOptions}
        />
        <Tab.Screen
          name={ROUTES.INSPECTIONS_TAB}
          component={InspectionsStack}
          options={inspectionsOptions}
        />
        <Tab.Screen
          name={ROUTES.PROFILE_TAB}
          component={Profile}
          options={profileOptions}
        />
        <Tab.Screen
          name={ROUTES.MORE_TAB}
          component={MoreStack}
          options={moreOptions}
        />
      </Tab.Navigator>
    </InspectionsProvider>
  );
}

export default TabStack;
