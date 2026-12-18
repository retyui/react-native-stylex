import { StrictMode, useLayoutEffect } from "react";
import { act, renderHook } from "@testing-library/react-native";

import { createEventEmitter } from "../createEventEmitter";
import { addDependency } from "../dependencyRegistry";
import { onUse } from "../dependencyUsage";

import { createUseStylesWithoutTheme } from "./createUseStylesWithoutTheme";

const TEST_DEPENDENCY_KEY = `test_${Math.random()}`;

const { on, emit } = createEventEmitter(TEST_DEPENDENCY_KEY);

addDependency(TEST_DEPENDENCY_KEY, (handler) => on(handler));

const useStyles = createUseStylesWithoutTheme(() => {
  // simulate using a dependency
  onUse(TEST_DEPENDENCY_KEY);

  return {
    root: { color: "red" },
  };
});

it("should use the same styles object to reduce memory usage", async () => {
  const { result } = await renderHook(() => ({
    stl1: useStyles(),
    stl2: useStyles(),
  }));

  expect(result.current.stl1).toBe(result.current.stl2);
});

it("should update styles when dependency changed", async () => {
  const { result } = await renderHook(() => ({
    stl1: useStyles(),
    stl2: useStyles(),
  }));

  const initialResult = { ...result.current };

  await act(() => {
    emit();
  });

  const updatedResult = { ...result.current };

  expect(initialResult.stl1).not.toBe(updatedResult.stl1);
  expect(initialResult.stl2).not.toBe(updatedResult.stl2);
});

it("should update styles when dependency changed in StrictMode", async () => {
  const { result } = await renderHook(() => useStyles(), {
    wrapper: StrictMode,
  });

  const initialResult = result.current;

  await act(() => {
    emit();
  });

  expect(result.current).not.toBe(initialResult);
});

it("should update styles when dependency changed before the effect subscribed", async () => {
  let initialResult;

  const { result } = await renderHook(() => {
    const styles = useStyles();

    // Layout effects run after render but before passive effects, so this
    // emits before useForceUpdate has subscribed
    useLayoutEffect(() => {
      initialResult = styles;
      emit();
    }, []);

    return styles;
  });

  expect(result.current).not.toBe(initialResult);
});

it("should stop updating after unmount", async () => {
  const { result, unmount } = await renderHook(() => useStyles());

  await unmount();

  const lastResult = result.current;

  await act(() => {
    emit();
  });

  expect(result.current).toBe(lastResult);
});

it("should return the same style when component rerender", async () => {
  const mockUseStyles = jest.fn(useStyles);

  const { result, rerender } = await renderHook(() => mockUseStyles());

  const initialResult = result.current;

  await rerender({});

  const updatedResult = result.current;

  expect(mockUseStyles).toHaveBeenCalledTimes(2);
  expect(initialResult).toBe(updatedResult);
});

it("should create styles without dependencies", async () => {
  const useStylesWithoutDependencies = createUseStylesWithoutTheme(() => ({
    root: { color: "red" },
  }));

  const { result } = await renderHook(() => useStylesWithoutDependencies());

  expect(result.current).toEqual({ root: { color: "red" } });
});
