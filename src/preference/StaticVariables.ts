export const ROUTES = {
  LOGIN: 'Login',
  HOME_TAB: 'HomeTab',
  INSPECTIONS_TAB: 'InspectionsTab',
  PROFILE_TAB: 'ProfileTab',
  MORE_TAB: 'MoreTab',
  MORE_HOME: 'More',
  OFFLINE_DASHBOARD: 'OfflineDashboard',
  STOPWATCH: 'Stopwatch',
  INSPECTION_LIST: 'InspectionList',
  CHECKLIST_FORM: 'ChecklistForm',
} as const;

export default {
  PAGE_MAIN_TABS: 'MainTabs',
  STORAGE_KEY_USER: 'loggedInUser',
  STORAGE_KEY_INSPECTIONS: 'inspections',
  STORAGE_KEY_STOPWATCH_SESSIONS: 'stopwatchSessions',
  STORAGE_KEY_CURRENT_STOPWATCH: 'currentStopwatch',
  PHOTO_FOLDER: 'inspection-photos',
  CAMERA_REQUESTED: 'cameraPermissionRequested',
  KEYCHAIN_SERVICE: 'siteinspectionapp.auth',
  KEYCHAIN_ACCOUNT: 'session',
} as const;
