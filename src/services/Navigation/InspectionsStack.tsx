import { createNativeStackNavigator } from '@react-navigation/native-stack';
import InspectionList from '../../modules/InspectionList';
import ChecklistForm from '../../modules/ChecklistForm';
import { ROUTES } from '../../preference/StaticVariables';
import type { InspectionsStackParamList } from './types';

const Stack = createNativeStackNavigator<InspectionsStackParamList>();

function InspectionsStack() {
  return (
    <Stack.Navigator
      initialRouteName={ROUTES.INSPECTION_LIST}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name={ROUTES.INSPECTION_LIST} component={InspectionList} />
      <Stack.Screen
        name={ROUTES.CHECKLIST_FORM}
        component={ChecklistForm}
        getId={({ params }) => (params.mode === 'new' ? 'new' : params.id)}
      />
    </Stack.Navigator>
  );
}

export default InspectionsStack;
