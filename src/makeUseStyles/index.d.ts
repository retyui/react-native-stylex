import type { ImageStyle, TextStyle, ViewStyle } from "react-native";

import { DefaultTheme } from "../DefaultTheme";

// Inlined replacement for `StyleSheet.NamedStyles`, removed from the generated
// React Native 0.88 type definitions.
type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

export function makeUseStyles<
  Theme extends DefaultTheme,
  T extends NamedStyles<T> | NamedStyles<any>,
>(getStyles: (theme: Theme) => T | NamedStyles<T>): () => T;
