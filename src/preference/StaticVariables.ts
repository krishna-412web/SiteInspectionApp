export const ROUTES = {
  LOGIN: 'Login',
  HOME_TAB: 'HomeTab',
  INSPECTIONS_TAB: 'InspectionsTab',
  PROFILE_TAB: 'ProfileTab',
  INSPECTION_LIST: 'InspectionList',
  CHECKLIST_FORM: 'ChecklistForm',
} as const;

export default {
  PAGE_MAIN_TABS: 'MainTabs',
  STORAGE_KEY_USER: 'loggedInUser',
  STORAGE_KEY_INSPECTIONS: 'inspections',
  PHOTO_FOLDER: 'inspection-photos',
  CAMERA_REQUESTED: 'cameraPermissionRequested',
  KEYCHAIN_SERVICE: 'siteinspectionapp.auth',
  KEYCHAIN_ACCOUNT: 'session',
} as const;
