/* eslint-disable react-hooks/immutability */
import { useEffect, useState } from "react";

import { getDependency } from "../dependencyRegistry";
import { getUsing } from "../dependencyUsage";
import { optimizeDependencies } from "../dimensions/utils";

export const useForceUpdate = (scope) => {
  const setState = useState(0)[1];
  const renderedVersion = scope.version;

  // Subscribe in an effect (not during render), so the subscription is
  // re-created when React re-runs effects without re-rendering (StrictMode,
  // <Activity>) and is never leaked by renders that don't commit (Suspense).
  useEffect(() => {
    const forceRerender = () => setState((val) => val + 1);

    scope.forceUpdate = scope.forceUpdate.concat(forceRerender);

    // A dependency may have changed between render and this effect, while
    // nothing was subscribed yet: re-render to pick up the new styles
    if (scope.version !== renderedVersion) {
      forceRerender();
    }

    return () => {
      scope.forceUpdate = scope.forceUpdate.filter(
        (fn) => fn !== forceRerender,
      );
    };
  }, [scope, setState, renderedVersion]);
};

export const getDependenciesKeys = () =>
  Object.keys(optimizeDependencies(getUsing())).sort();

export const subscribe = (dependenciesKeys, handler) => {
  if (dependenciesKeys.length === 0) {
    /* istanbul ignore next */
    return () => {};
  }

  const unsubscribeFns = dependenciesKeys
    .map(getDependency)
    .filter(
      /* istanbul ignore next */
      process.env.NODE_ENV !== "production"
        ? (onChange, index) => {
            const dependencyName = dependenciesKeys[index];

            if (!onChange) {
              console.warn(
                `[react-native-stylex] Could not find onChange handler for ${dependencyName}!`,
              );
            }

            return !!onChange;
          }
        : Boolean,
    )
    .map((onChange) => onChange(handler));

  return () => {
    unsubscribeFns.forEach((unsubscribe) => unsubscribe());
  };
};
