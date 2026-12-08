---
"react-native-stylex": patch
---

Fix `makeUseStyles` hooks losing their dependency subscription under React `<StrictMode>` (and `<Activity>`), which left components with stale styles after Dimensions, appearance or media-query changes
