import type { NavigatorScreenParams } from '@react-navigation/native';
import type { FormMode } from '../../types/Inspection';
import StaticVariables, { ROUTES } from '../../preference/StaticVariables';

export type ChecklistFormParams =
  | { mode: Extract<FormMode, 'new'> }
  | { mode: Exclude<FormMode, 'new'>; id: string };

export type InspectionsStackParamList = {
  [ROUTES.INSPECTION_LIST]: undefined;
  [ROUTES.CHECKLIST_FORM]: ChecklistFormParams;
};

export type MainTabParamList = {
  [ROUTES.HOME_TAB]: undefined;
  [ROUTES.INSPECTIONS_TAB]:
    | NavigatorScreenParams<InspectionsStackParamList>
    | undefined;
  [ROUTES.PROFILE_TAB]: undefined;
};

export type RootStackParamList = {
  [ROUTES.LOGIN]: undefined;
  [StaticVariables.PAGE_MAIN_TABS]:
    | NavigatorScreenParams<MainTabParamList>
    | undefined;
};
