# Offline tools source research

24 December2026, canonical /mnt/e/Android/Projects/SiteInspectionApp. AGENTS/reviewer/memory/setup read before work. main95fdb2a is clean, Profile PR5 is merged. Existing153-test/10-phone/9-browser report describes that baseline only. Existing palette, notifications, navigation, domain handler, shared-array/MMKV, AuthContext and prepared tests were inspected; all relevant runtime callers are traced in the plan. No SafeTapp source was found under the four available projects. Boole inherited the parent model/context and independently confirmed failure/session/revision/photo risks.

Source-of-truth checks: raw inspections are one shared JSON array, user filtering and owner+ID upserts, not original per-user keys. Token is Keychain-only; profile common MMKV. Upload/Redux were optional until this explicit task. Original Axios interceptor removal stays a user override. Current complete-save validation applies to Submit/edit; partial drafts remain valid but empty drafts do not. One local-copy form and photo lifecycle must remain.

Registry metadata verified before development: RTK2.17.0 peers React19/react-redux9; react-redux9.3.2 peers Redux5/React19; redux-persist6.0.0 peers Redux>4; NetInfo12.1.5 peers current RN. None installed at start. Official docs checked: https://redux.js.org/toolkit/usage/usage-guide , https://github.com/rt2zz/redux-persist (installed v6 source remains the implementation truth), https://github.com/react-native-netinfo/react-native-netinfo , https://dummyjson.com/docs/posts . DummyJSON Add documents simulation; NetInfo connectivity/reachability can be null. No live POST was performed for research.

The user explicitly authorized plan/dev/review/test creation and delegated More-screen design. This is separate from planning-only skill permission; no confirmation/commit step is invented. New feature/offline-tools branch. No tests/build/device actions, server writes or publication are authorized by research.

Initial source fingerprint:

```json
{
  "time": "2026-12-24T14:48:57.173548+05:30",
  "project": "/mnt/e/Android/Projects/SiteInspectionApp",
  "head": "95fdb2a2f2cce440dff4361cc2378aa84f0f7588",
  "base": "main 95fdb2a (Profile PR5 merged)",
  "branch": "feature/offline-tools",
  "hashes": {
    "App.tsx": "bc640a3ae14c95c70d669609fdfac06a600152996894a2d4f8ae8b16e98560aa",
    "__tests__/Api.test.ts": "f912aaf4376e57c702888579d47e90b7576bc6f88a3d2b1558fe3f191b649823",
    "__tests__/App.test.tsx": "8457d27900a9273cd3c225af43382a490e11e542f8968af15c8fb8b8114be4c3",
    "__tests__/AuthContext.test.tsx": "25afbf59853664cc9ceda968bd65c2bc17650977a0d7b54602bc22daf08cf6fa",
    "__tests__/ChecklistForm.test.tsx": "dcbc915bec53472d01b632ab98b0e533fd750672a4a57d2532375656bb20fab8",
    "__tests__/Home.test.tsx": "3379f7bc72f67ea06cf365cb69ac617cd8c974f127ede49a3aba9ac46f593dde",
    "__tests__/Inspection.test.ts": "dbc7aa2d4e43dd860b4500dd22f2c8a1ac6ed37a822550befe26c8df865cc167",
    "__tests__/InspectionList.test.tsx": "c1e239b6846b50ecf2ff0973b7148e6e5435c63b5f4e8ed9b2e05f3cad3ad0ac",
    "__tests__/InspectionNavigation.test.tsx": "8367b8865ec35d1eb00eb281d997ee2d08c35bfb910c236dbfad37f664187515",
    "__tests__/InspectionPhoto.test.ts": "2479aa892f2c51286b62d792a1df5821642a9ab9f45eca4a8425d518cd650b12",
    "__tests__/InspectionsContext.test.tsx": "5088b5e24139e875813db078cba8caea6c426e996d7f4f36f2357d3fe06da01e",
    "__tests__/Login.test.tsx": "1a7416ad8dd711250194f575e3d6f20e85854dfbfffd6be0aa7cafe8772ea6b3",
    "__tests__/NotificationModal.test.tsx": "51bcd1075cfb432a7405e617eea5080d8fcf557f71762aeb5b91a3e4e89bf900",
    "__tests__/Profile.test.tsx": "a43ee2590dcc9f6327287e3514a03ee4a020cf4e1e588d4fea4aa3fdb5b8ae4b",
    "__tests__/Storage.test.ts": "9f76f441461d2d0cf42af77b59a212b21d9e9f3e5e3807b89da33d43cb83ac0d",
    "__tests__/Token.test.ts": "d67700a088fedc7e5f7fe9adcfab923eede4c411aaec351fd8a6845cff58ec13",
    "jest-setup.js": "178c5e50951e46958f69ec228a08d75e63207779588905de1093f5ac7671b1e7",
    "package-lock.json": "3fb2e40088f016274820415b3471b48fb40add384eb317f2288d7cec99d8f6ab",
    "package.json": "9de76c0ee1131897388ad148bd70b8b436fd0b3b2eeb55756750cc26c7a629dd",
    "src/components/Brand/index.tsx": "cb2162d8d730ad8bb5fcdcf985bf17a850d78b1205f7fd61be94bc1fa723ebb1",
    "src/components/Brand/style.ts": "a17e8ffe6d067290204fa25d37fa7379c68f89c7eb9ee6545660927238c1d13f",
    "src/components/InspectionRow/index.tsx": "43853847dd505fccae03d27f625545a80e60c922f572ec4bf2631f36ad374c6e",
    "src/components/InspectionRow/style.ts": "6a96a9d5381d5367774508adf7642d998c4d0eaa3c3fc433768c029f7c0e4242",
    "src/components/NotificationModal/index.tsx": "5f2e9dc324227647d9a5dca35273dbfca211f68053cc59edb2ce72f2d829cc8e",
    "src/components/NotificationModal/style.ts": "2eff38afe673f3dccf11f881741f10a000e1256e69c6c33de01207175b7d8a82",
    "src/handler/Inspection/index.ts": "666a31e43df448778810cf315dc17e88f6e790a67fc05fb1ea098917bbbf45d9",
    "src/handler/Permission/index.ts": "8120c6b89dfadebd9381b1da01575f26177e274308791ce7c3c9da3565bfa0c7",
    "src/handler/Photo/index.ts": "55607e0b7a88968e11cf77a13bf9eceb079b6a1d355a0c5b155315d2d35ab5c8",
    "src/handler/Storage/index.ts": "221a9cef4d980e46d4154b313ad98a12dc41c66d5006cdaeeaa8aeaa42cb1160",
    "src/handler/Token/index.ts": "0fae6e61716057ddd65ebfb2234a30bf3e3a6818b41d879921f4670995b16b89",
    "src/modules/ChecklistForm/index.tsx": "56864877e2d7cc54d31ea0d5c813a8f32d2ab45d24203afbf07a97f011a5388e",
    "src/modules/ChecklistForm/style.ts": "ebfea0b31904fef317392f40928730ea893265c09e02b6ec517ca1a7f071ee51",
    "src/modules/Home/index.tsx": "4175df9595c7bc5f87fdcd75b49aff77f1713574b80b0db5c61f9df2d7c2d98a",
    "src/modules/Home/style.ts": "02e2f69fc33b7e13ad60f6b4495b86dfc6313e9fb36d630463ecc917d6b966c5",
    "src/modules/InspectionList/index.tsx": "4fec00fe745cd5187ec98e32a8279e236e20cc3f894a177276412ef5e1d88c83",
    "src/modules/InspectionList/rows.ts": "ac29f36e34e1df296da8a45793dd05dbe64d0f0c87a0796bee4eb911c55bc504",
    "src/modules/InspectionList/style.ts": "f54ac77760060f93859ba345f91568f7a16e396d03f2ce67522479fa2258cf56",
    "src/modules/Login/index.tsx": "da93a9a211154d27de59ddfaeaf7d25a521f157bb47ad3a31efe0eddc7c2fe50",
    "src/modules/Login/style.ts": "30a60c919fa6a0d806ef4317d5e5aa21715651a709ba323e0eda783d73fac06a",
    "src/modules/Profile/index.tsx": "bf9aba6fe404214f6dd0aca9486eb95bf98a6a8060ade73912b59b096a6fc4ad",
    "src/modules/Profile/style.ts": "d551b3c6959acc462fdfc8d70787cb3f63186a3bf4f3d5b3659d7959736e6b7e",
    "src/preference/ConfigSettings.ts": "2a59810a6c7dd26cac38cfba0237d56501d2753e5015654ea7e64c3a151f33ea",
    "src/preference/StaticVariables.ts": "8dacb5e7aee8d20ca8da6c1f9a601f1f120eeb26d4bc4582df2aaf3299606d84",
    "src/services/Api/index.ts": "529b8c43fb76b479d1a8f9f33ce8e86087e1e98f0d6059dfd04a51be2f1270b9",
    "src/services/Api/types.ts": "d6d4d5870ee77b167ebf45e329a3772b8fa1ab8fb1d20b1649ac10fae1632ed4",
    "src/services/Context/AuthContext.tsx": "7089bfbc6962ab4d7aa5d1ddc877978a5423fed7c7d93d027d8097b5606a4a01",
    "src/services/Context/InspectionsContext.tsx": "a793b66d74b6f024086031170f98b4d9b77f8b63a24222e5f58161c51e7230cf",
    "src/services/Navigation/InspectionsStack.tsx": "1f17c0a7e5cb40b351a01fd273da7fd71671f036a913071168c9e4842c928204",
    "src/services/Navigation/RootStack.tsx": "91afc0d4759776b88b3b455f60404cec08d43cc3ed097f4b19be6cadc67a205b",
    "src/services/Navigation/TabStack.tsx": "2994b18b029862ede9d6b7db4cd17f219dec1887c4c064303efce2027a269f01",
    "src/services/Navigation/index.tsx": "c0451322460e789d350ce18f583b17ee10d3bebf9bc1c65385b7aa751fa93ec6",
    "src/services/Navigation/types.ts": "7c459b88459c3cf6000895a3b2886742eea96d6c0812159c5399f1aa62600b0c",
    "src/theme/theme.ts": "50ba2160cfdc0ab289456206b49ea132ecd3c0bc4c112b35f5b012445f91fd73",
    "src/types/Inspection.ts": "f8c8aecf394e753659ad9fc5946eddd8bebc97d251369c6210a936f6d4f8e8ef",
    "src/types/User.ts": "0701be115b6dae86a172f5542cb42bfe036f2a99ec11789f33a092b1fc27bbd8",
    "testUtils/auth.ts": "4b665b0cc1b6c6752e4dfce745f1cbbaebf56331211e735aaa048831edf214cc",
    "testUtils/inspections.ts": "b6662e681b5cf4d52494a90d1cb5cc96d8b2eaf093b81c93d9855efb6db6341e"
  }
}
```


## Stopwatch/history correction research

The latest user explicitly requests upload tags in both existing row consumers, first start/stop times and saved mandatory-title stopwatch sessions. The active Redux timer is not persisted; existing MMKV singleton and custom NotificationModal are reused. No saved stopwatch handler or shared ID/date validation helper exists beyond inspection-specific logic. Do not couple stopwatch data to inspection validation/upload metadata. Initial current-worktree/index fingerprint:

```json
{
  "time": "2026-12-24T11:43:02.990584+00:00",
  "branch": "feature/offline-tools",
  "head": "95fdb2a2f2cce440dff4361cc2378aa84f0f7588",
  "indexTree": "92c922ea8b5519b52505be078ddf65df89d3d40f",
  "hashes": {
    "src/modules/Stopwatch/index.tsx": "15c467432721ba0de8e9ef561a88a49ac10d7f11915ffdd35e266fef5ad6d9a0",
    "src/modules/Stopwatch/style.ts": "8f818d59ff2056e068cc61f50725acddefac1976d3dbb52d9c0f2edff89e7483",
    "src/modules/Stopwatch/stopwatchSlice.ts": "29e105a14ba159dfd6d95522e5d59e943a2d1a1bae43ce993d71428c084fd3a7",
    "src/preference/StaticVariables.ts": "786e98429d66d999a69fa9ef46555fecf9ade2ccade5b04694b8a04ce37242ae",
    "src/components/InspectionRow/index.tsx": "43853847dd505fccae03d27f625545a80e60c922f572ec4bf2631f36ad374c6e",
    "src/components/InspectionRow/style.ts": "6a96a9d5381d5367774508adf7642d998c4d0eaa3c3fc433768c029f7c0e4242",
    "src/services/Store/index.ts": "d0d9ed85a163c3562d74798728138c10410d91ff03c673b6007600e2a6bc09d5",
    "__tests__/Stopwatch.test.tsx": "8b97c9dcb1583d206418bce0cc192948ceeaed8a8cab7dfbedeca31d469b042e",
    "__tests__/StopwatchSlice.test.ts": "8f0aba1e58e5ca2d42100c1c3fd0fa02555da461616bdc8c4c5c0c92dd3b2924"
  }
}
```


## Shared stopwatch/current correction fingerprint

Latest user clarification supersedes owner-specific history keys and transient-only current timing. Existing store factory and pure timer actions verified; explicit owner must be supplied by the authenticated provider. Snapshot before changes:

```json
{
  "time": "2026-12-24T12:01:29.528140+00:00",
  "head": "95fdb2a2f2cce440dff4361cc2378aa84f0f7588",
  "branch": "feature/offline-tools",
  "indexTree": "92c922ea8b5519b52505be078ddf65df89d3d40f",
  "hashes": {
    "src/handler/Stopwatch/index.ts": "9411f0d0466ea750e863985e9527dded461380403c46a0e633966feba31d3543",
    "src/modules/Stopwatch/stopwatchSlice.ts": "83d1130251a0b8b44ad1db78e1d5ca6c73f48ecfbc29e7abbeb95df26d424391",
    "src/modules/Stopwatch/index.tsx": "b582a17aaa78dc29de82292c3de6569c15c3e1b6ebb1c2a1045de2f0acfb9a45",
    "src/services/Store/index.ts": "d0d9ed85a163c3562d74798728138c10410d91ff03c673b6007600e2a6bc09d5",
    "src/services/Store/Provider.tsx": "de3dc711bdee94d625498f0aed82f07a76c99167e0923f79ba7f0028c7d3e992",
    "src/services/Context/InspectionsContext.tsx": "df215ac354d3e8565014a547818a8dd18c073703dda0a2ba74bfc11e97ef0b2b",
    "src/preference/StaticVariables.ts": "932d8814e17888cab4e526a4d16eec3d27645103b23202815af1ff43123f018d",
    "src/types/Stopwatch.ts": "4cf429fd5c7f49db800209028f49f9382d28b57ac169ffbe832ee763c8a717c2"
  }
}
```
