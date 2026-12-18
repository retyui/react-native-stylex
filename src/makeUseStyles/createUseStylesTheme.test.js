/* eslint-disable react/prop-types */
import { createRef, StrictMode, useLayoutEffect } from "react";
import { act, render, renderHook } from "@testing-library/react-native";

import { ThemeProvider } from "../context";
import { createEventEmitter } from "../createEventEmitter";
import { addDependency } from "../dependencyRegistry";
import { onUse } from "../dependencyUsage";

import { createUseStylesTheme } from "./createUseStylesTheme";

it("should create styles using a theme", async () => {
  const mockGetStyles = jest.fn(({ colors }) => ({
    root: { color: colors.red },
  }));

  const useStyles = createUseStylesTheme(mockGetStyles);
  const { result } = await renderHook(() => useStyles(), {
    wrapper: (p) => <ThemeProvider {...p} value={{ colors: { red: "red" } }} />,
  });

  expect(result.current).toEqual({
    root: { color: "red" },
  });
});

it("should create styles once", async () => {
  const theme = { colors: { red: "red" } };
  const mockGetStyles = jest.fn(({ colors }) => ({
    root: { color: colors.red },
  }));

  const useStyles = createUseStylesTheme(mockGetStyles);

  await renderHook(
    () => {
      useStyles();
      useStyles();
      useStyles();
    },
    {
      wrapper: (p) => <ThemeProvider {...p} value={theme} />,
    },
  );

  expect(mockGetStyles).toHaveBeenCalledTimes(1);
});

it("should not update styles when component rerender", async () => {
  const theme = { colors: { red: "red" } };
  const mockGetStyles = jest.fn(({ colors }) => ({
    root: { color: colors.red },
  }));

  const useStyles = createUseStylesTheme(mockGetStyles);
  const MyComp = () => {
    useStyles();
    return null;
  };
  const MyCompWithProvider = ({ value = theme, a = 0 }) => (
    <ThemeProvider value={value}>
      <MyComp a={a} />
    </ThemeProvider>
  );
  const { rerender } = await render(<MyCompWithProvider />);

  await rerender(<MyCompWithProvider value={theme} a={1} />);
  await rerender(<MyCompWithProvider value={theme} a={2} />);
  await rerender(<MyCompWithProvider value={theme} a={3} />);

  expect(mockGetStyles).toHaveBeenCalledTimes(1);
});

it("should use memoized styles when component rerender", async () => {
  const theme = { colors: { red: "red" } };
  const mockGetStyles = jest.fn(({ colors }) => ({
    root: { color: colors.red },
  }));

  const result = createRef();
  const useStyles = createUseStylesTheme(mockGetStyles);
  const MyComp = () => {
    result.current = useStyles();
    return null;
  };
  const MyCompWithProvider = ({ value = theme, a = 0 }) => (
    <ThemeProvider value={value}>
      <MyComp a={a} />
    </ThemeProvider>
  );
  const { rerender } = await render(<MyCompWithProvider />);

  const initialStyles = result.current;

  await rerender(<MyCompWithProvider value={theme} a={1} />);
  await rerender(<MyCompWithProvider value={theme} a={2} />);
  await rerender(<MyCompWithProvider value={theme} a={3} />);

  const afterUpdateStyles = result.current;

  expect(afterUpdateStyles).toBe(initialStyles);
});

it.skip("should update styles when theme was changed", () => {
  const initialTheme = { colors: { red: "red" } };
  const newTheme = { colors: { red: "white" } };

  const mockGetStyles = jest.fn(({ colors }) => ({
    root: { color: colors.red },
  }));

  const useStyles = createUseStylesTheme(mockGetStyles);
  const MyComp = (props) => {
    useStyles();
    return props.a;
  };

  const MyCompWithProvider = ({ value = initialTheme, a = 0 }) => (
    <ThemeProvider value={value}>
      <MyComp a={a} />
    </ThemeProvider>
  );
  const { rerender } = render(<MyCompWithProvider />);

  rerender(<MyCompWithProvider value={newTheme} />);

  expect(mockGetStyles).toHaveBeenCalledTimes(2);
});

it("should update styles when dependency changed", async () => {
  const theme = { colors: { red: "red" } };
  const TEST_DEPENDENCY_KEY = `test_${Math.random()}`;
  const { on, emit } = createEventEmitter(TEST_DEPENDENCY_KEY);
  const mockGetStyles = jest.fn(({ colors }) => {
    // simulate using a dependency
    onUse(TEST_DEPENDENCY_KEY);

    return {
      root: { color: colors.red },
    };
  });

  addDependency(TEST_DEPENDENCY_KEY, (handler) => on(handler));

  const useStyles = createUseStylesTheme(mockGetStyles);

  await renderHook(() => useStyles(), {
    wrapper: (p) => <ThemeProvider {...p} value={theme} />,
  });

  await act(() => {
    emit();
  });

  expect(mockGetStyles).toHaveBeenCalledTimes(2);
});

it("should update styles when dependency changed in StrictMode", async () => {
  const theme = { colors: { red: "red" } };
  const TEST_DEPENDENCY_KEY = `test_${Math.random()}`;
  const { on, emit } = createEventEmitter(TEST_DEPENDENCY_KEY);
  const mockGetStyles = jest.fn(({ colors }) => {
    // simulate using a dependency
    onUse(TEST_DEPENDENCY_KEY);

    return {
      root: { color: colors.red },
    };
  });

  addDependency(TEST_DEPENDENCY_KEY, (handler) => on(handler));

  const result = createRef();
  const useStyles = createUseStylesTheme(mockGetStyles);
  const MyComp = () => {
    result.current = useStyles();
    return null;
  };

  // `StrictMode` has to be the root element to double-invoke effects
  await render(
    <StrictMode>
      <ThemeProvider value={theme}>
        <MyComp />
      </ThemeProvider>
    </StrictMode>,
  );

  const initialStyles = result.current;

  await act(() => {
    emit();
  });

  expect(mockGetStyles).toHaveBeenCalledTimes(2);
  expect(result.current).not.toBe(initialStyles);
});

it("should update styles when dependency changed before the effect subscribed", async () => {
  const theme = { colors: { red: "red" } };
  const TEST_DEPENDENCY_KEY = `test_${Math.random()}`;
  const { on, emit } = createEventEmitter(TEST_DEPENDENCY_KEY);
  const mockGetStyles = jest.fn(({ colors }) => {
    // simulate using a dependency
    onUse(TEST_DEPENDENCY_KEY);

    return {
      root: { color: colors.red },
    };
  });

  addDependency(TEST_DEPENDENCY_KEY, (handler) => on(handler));

  const useStyles = createUseStylesTheme(mockGetStyles);
  let initialStyles;

  const { result } = await renderHook(
    () => {
      const styles = useStyles();

      // Layout effects run after render but before passive effects, so this
      // emits before useForceUpdate has subscribed
      useLayoutEffect(() => {
        initialStyles = styles;
        emit();
      }, []);

      return styles;
    },
    {
      wrapper: (p) => <ThemeProvider {...p} value={theme} />,
    },
  );

  expect(mockGetStyles).toHaveBeenCalledTimes(2);
  expect(result.current).not.toBe(initialStyles);
});

it("should keep dependencies of every theme subscribed", async () => {
  const lightTheme = { usesDependency: true };
  const darkTheme = { usesDependency: false };
  const TEST_DEPENDENCY_KEY = `test_${Math.random()}`;
  const { on, emit } = createEventEmitter(TEST_DEPENDENCY_KEY);
  const mockGetStyles = jest.fn(({ usesDependency }) => {
    if (usesDependency) {
      // simulate using a dependency only for some themes
      onUse(TEST_DEPENDENCY_KEY);
    }

    return {
      root: { color: "red" },
    };
  });

  addDependency(TEST_DEPENDENCY_KEY, (handler) => on(handler));

  const lightResult = createRef();
  const useStyles = createUseStylesTheme(mockGetStyles);
  const LightComp = () => {
    lightResult.current = useStyles();
    return null;
  };
  const DarkComp = () => {
    useStyles();
    return null;
  };

  await render(
    <>
      <ThemeProvider value={lightTheme}>
        <LightComp />
      </ThemeProvider>
      <ThemeProvider value={darkTheme}>
        <DarkComp />
      </ThemeProvider>
    </>,
  );

  const initialLightStyles = lightResult.current;

  await act(() => {
    emit();
  });

  expect(lightResult.current).not.toBe(initialLightStyles);
});
