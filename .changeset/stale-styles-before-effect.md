---
"react-native-stylex": patch
---

Fix `makeUseStyles` hooks keeping stale styles when a Dimensions, appearance or media-query change happens after a component renders but before its effects run
