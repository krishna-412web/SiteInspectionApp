import type { FormMode } from '../../models/Inspection';
import StaticVariables from '../../preference/StaticVariables';

export type ChecklistFormParams =
  | { mode: Extract<FormMode, 'new'> }
  | { mode: Exclude<FormMode, 'new'>; id: string };

export type MainTabParamList = {
  [StaticVariables.PAGE_HOME]: undefined;
  [StaticVariables.PAGE_INSPECTION_LIST]: undefined;
  [StaticVariables.PAGE_PROFILE]: undefined;
};

export type RootStackParamList = {
  [StaticVariables.PAGE_LOGIN]: undefined;
  [StaticVariables.PAGE_MAIN_TABS]: undefined;
  [StaticVariables.PAGE_CHECKLIST_FORM]: ChecklistFormParams;
};
