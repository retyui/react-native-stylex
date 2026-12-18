---
"react-native-stylex": patch
---

Fix `makeUseStyles` with a theme dropping the dependency subscriptions of one theme's styles when styles for another theme were created, which left those styles stale after Dimensions, appearance or media-query changes
