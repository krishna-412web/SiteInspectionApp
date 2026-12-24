import { createNativeStackNavigator } from '@react-navigation/native-stack';
import More from '../../modules/More';
import OfflineDashboard from '../../modules/OfflineDashboard';
import Stopwatch from '../../modules/Stopwatch';
import { ROUTES } from '../../preference/StaticVariables';
import type { MoreStackParamList } from './types';

const Stack = createNativeStackNavigator<MoreStackParamList>();
const MoreStack = () => (
  <Stack.Navigator
    initialRouteName={ROUTES.MORE_HOME}
    screenOptions={{ headerShown: false }}
  >
    <Stack.Screen name={ROUTES.MORE_HOME} component={More} />
    <Stack.Screen
      name={ROUTES.OFFLINE_DASHBOARD}
      component={OfflineDashboard}
    />
    <Stack.Screen name={ROUTES.STOPWATCH} component={Stopwatch} />
  </Stack.Navigator>
);
export default MoreStack;
