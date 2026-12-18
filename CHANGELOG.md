# Change Log

This project adheres to [Semantic Versioning](http://semver.org/).

## 5.0.2

### Patch Changes

- [#25](https://github.com/retyui/react-native-stylex/pull/25) [`e5471ee`](https://github.com/retyui/react-native-stylex/commit/e5471eec2370c2ff951fa4ba158dffd8796d5820) Thanks [@retyui](https://github.com/retyui)! - Fix the internal event emitter removing every subscription of a callback when only one of them was unsubscribed

- [#23](https://github.com/retyui/react-native-stylex/pull/23) [`e3973fb`](https://github.com/retyui/react-native-stylex/commit/e3973fbfd646c7aa06343b07d5586882de82ccd2) Thanks [@retyui](https://github.com/retyui)! - Fix `makeUseStyles` hooks keeping stale styles when a Dimensions, appearance or media-query change happens after a component renders but before its effects run

- [#21](https://github.com/retyui/react-native-stylex/pull/21) [`3160d55`](https://github.com/retyui/react-native-stylex/commit/3160d551d5e3335ad5aab613d85b9231060a860a) Thanks [@retyui](https://github.com/retyui)! - Fix `makeUseStyles` hooks losing their dependency subscription under React `<StrictMode>` (and `<Activity>`), which left components with stale styles after Dimensions, appearance or media-query changes

- [#24](https://github.com/retyui/react-native-stylex/pull/24) [`cfd5dfe`](https://github.com/retyui/react-native-stylex/commit/cfd5dfe40e63f15594fdc461ebf0a23913cf5836) Thanks [@retyui](https://github.com/retyui)! - Fix `makeUseStyles` with a theme dropping the dependency subscriptions of one theme's styles when styles for another theme were created, which left those styles stale after Dimensions, appearance or media-query changes

## 5.0.1

### Patch Changes

- [`7e0a854`](https://github.com/retyui/react-native-stylex/commit/7e0a85410115eba2afdd596654316aec86a14fda) Thanks [@retyui](https://github.com/retyui)! - Publish via npm trusted publishing with provenance

# 5.0.0

🚨 **BREAKING CHANGES:**

- Remove support for deprecated `react-native-dark-mode`
- React 19 **required**
- `forceRerender` emit re-renders properly (prev. re-renders might be skipped in case `true -> false -> true`)

Changes:

- Eslint flat config
- Update dev dependencies
- Added React Compiler annotations
- Reduce npm pkg. size by removing `makeUseStyles/test-type.js `
- Update `prettier`

# 4.2.0

- Update save-area types and use `initialMetrics` by default

# 4.1.1

- Fix invalid import [#12](https://github.com/retyui/react-native-stylex/issues/12)

# 4.1.0

- Extend a [Media Query API](docs/media-query.md)
  - `createBreakpointsMatcher(...)` [#8](https://github.com/retyui/react-native-stylex/issues/8)
  - `createBreakpoints(...)`

# 4.0.0

- Optimize memory usage [#9](https://github.com/retyui/react-native-stylex/issues/9)

```js
// 4.x.x
useStyles() === useStyles(); // true
// 1.x.x - 3.x.x
useStyles() === useStyles(); // false
```

- Add [dimensions api](docs/dimensions.md)
- Improve [typescript support](docs/ts.md)
- Add tests for types
- Update dev dependencies

**Breaking changes:**

- Type `MakeUseStylesFn<TTheme>` was removed!
  Use [declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html#module-augmentation) to define type for `Theme`.
  More info [typescript guide](docs/ts.md)...

# 3.1.0

- Replace custom module [react-native-appearance](https://github.com/expo/react-native-appearance) with core [react-native Appearance](https://reactnative.dev/docs/appearance)

# 3.0.0

- Add support for the latest [react-native-safe-area-context@1.0.0](https://github.com/th3rdwave/react-native-safe-area-context/releases/tag/v1.0.0) API
- Publish a compatible bundle
- Update dev deps

# 2.2.0

- Fix expo issue `Unable to resolve module 'module://EmitterSubscription.js'`

# 2.1.0

- Add integrations with [react-native-appearance](docs/appearance.md)

# 2.0.0

Deprecate first argument as object `makeUseStyles({ styles: {color: 'red'}})` now only functions allow `makeUseStyles (() => (({ styles: {color : 'red'}}))`

Improve memoization logic

Add integrations with third party modules\APIs:

- [react-native-safe-area](docs/safe-area.md)
- [react-native-dark-mode](https://github.com/retyui/react-native-stylex/blob/478f547eac70739522f041ab6800819f800fded1/docs/dark-mode.md)
- [Media Query](docs/media-query.md)
- [Orientation](docs/orientation.md)
- [i18n](docs/i18n.md)

# 1.1.3

- Improve recreating styles
- Added test
- Added helper type `MakeUseStylesFn`

# 1.1.1

- Fix a `makeUseStyles` function type definition

# 1.1.0

- Added a new helper hook`useColorTransition((theme: Theme) => string): AnimatedValue`

# 1.0.0

- Release
