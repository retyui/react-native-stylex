import { StyleSheet } from "react-native";

import { resetUsing } from "../dependencyUsage";
import { useTheme } from "../useTheme";

import { getDependenciesKeys, subscribe, useForceUpdate } from "./utils";

export function createUseStylesTheme(getStyles) {
  const scope = {
    styles: new WeakMap(),
    forceUpdate: [],
    // Dependencies of every cached theme's styles
    keys: [],
    unsubscribe: () => {},
    version: 0,
  };

  function onUpdate() {
    // Clear all styles to recreate them after dependencies update
    scope.styles = new WeakMap();
    scope.keys = [];
    scope.version += 1;
    scope.forceUpdate.forEach((fn) => fn());
  }

  function initStyle(theme) {
    resetUsing();

    const style = StyleSheet.create(getStyles(theme));
    // Keep the dependencies of styles cached for other themes subscribed
    const keys = [...new Set([...scope.keys, ...getDependenciesKeys()])].sort();

    if (keys.join() !== scope.keys.join()) {
      scope.unsubscribe();
      scope.keys = keys;
      scope.unsubscribe = subscribe(keys, onUpdate);
    }

    return style;
  }

  return function useStyles() {
    "use memo";
    const theme = useTheme();

    useForceUpdate(scope);

    if (!scope.styles.has(theme)) {
      scope.styles.set(theme, initStyle(theme));
    }

    return scope.styles.get(theme);
  };
}
