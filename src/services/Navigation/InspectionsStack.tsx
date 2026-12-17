import { createNativeStackNavigator } from '@react-navigation/native-stack';
import InspectionList from '../../modules/InspectionList';
import { ROUTES } from '../../preference/StaticVariables';
import type { InspectionsStackParamList } from './types';

const Stack = createNativeStackNavigator<InspectionsStackParamList>();

function InspectionsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.INSPECTION_LIST} component={InspectionList} />
    </Stack.Navigator>
  );
}

export default InspectionsStack;
