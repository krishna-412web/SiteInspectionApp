import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Home from '../../modules/Home';
import Profile from '../../modules/Profile';
import { ROUTES } from '../../preference/StaticVariables';
import { theme } from '../../theme/theme';
import InspectionsStack from './InspectionsStack';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function TabStack() {
  return (
    <Tab.Navigator
      initialRouteName={ROUTES.HOME_TAB}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.mutedText,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
        },
        tabBarItemStyle: {
          minHeight: theme.size.touchTarget,
          minWidth: theme.size.touchTarget,
        },
      }}
    >
      <Tab.Screen
        name={ROUTES.HOME_TAB}
        component={Home}
        options={{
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
        }}
      />
      <Tab.Screen
        name={ROUTES.INSPECTIONS_TAB}
        component={InspectionsStack}
        options={{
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
        }}
      />
      <Tab.Screen
        name={ROUTES.PROFILE_TAB}
        component={Profile}
        options={{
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
        }}
      />
    </Tab.Navigator>
  );
}

export default TabStack;
