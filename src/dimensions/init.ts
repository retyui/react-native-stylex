import { Dimensions, ScaledSize } from "react-native";

import { createEventEmitter } from "../createEventEmitter";
import { addDependency } from "../dependencyRegistry";

import { SCREEN_DEPENDENCY_KEY, WINDOW_DEPENDENCY_KEY } from "./consts";

const { get, addEventListener } = Dimensions;

const state = { window: get("window"), screen: get("screen") };

const windowEventEmitter = createEventEmitter(WINDOW_DEPENDENCY_KEY);
const screenEventEmitter = createEventEmitter(SCREEN_DEPENDENCY_KEY);

interface DimensionsChange {
  window: ScaledSize;
  screen: ScaledSize;
}

const isNotEqual = (a: ScaledSize, b: ScaledSize) =>
  a.width !== b.width || a.height !== b.height;

addDependency(WINDOW_DEPENDENCY_KEY, (handler: () => void) =>
  windowEventEmitter.on(handler),
);

addDependency(SCREEN_DEPENDENCY_KEY, (handler: () => void) =>
  screenEventEmitter.on(handler),
);

// `Dimensions.addEventListener` is typed as `Function` in the generated React
// Native 0.88 types, so the handler parameters need an explicit annotation.
addEventListener("change", ({ window, screen }: DimensionsChange) => {
  if (isNotEqual(screen, state.screen)) {
    state.screen = screen;

    screenEventEmitter.emit();
  }

  if (isNotEqual(window, state.window)) {
    state.window = window;

    windowEventEmitter.emit();
  }
});
