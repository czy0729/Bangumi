# iOS / Android 双环境兼容红线

同一套代码跑两个差异很大的运行环境，改动必须同时兼容两者。涉及 ref 透传、worklets、reanimated、跨端 API 时先读本文件。

| | iOS | Android |
| --- | --- | --- |
| React Native | 0.88（新架构） | 0.72.10（旧架构） |
| React | 19.2 | 18.2 |
| react-native-reanimated | 4.5.1 | 3.6 |

## 兼容红线

1. **React 19「ref 作为普通 prop 传递」在 React 18（Android）不成立**：依赖 cloneElement / 函数组件透传 ref 的写法在 Android 会丢 ref（`Function components cannot be given refs`），React 18 需要 `forwardRef`
2. **跨线程调度走 `@utils/worklets`**（内部按 `IOS_IPA` 降级到 reanimated 的 `runOnJS` / `runOnUI`，3.6 无 `scheduleOnRN`）；直引 `react-native-worklets` 由 `no-restricted-imports` 拦截
3. **只用两边都有的 reanimated 能力**（`useSharedValue` / `useAnimatedStyle` / `withTiming` / `withSpring` / `interpolate` / `runOnJS` 等），避免 reanimated 4 独有 API 与新架构专属特性
4. **RN 0.72 与 0.88 差异**：新架构专属 prop 与较新的 RN API 要确认 0.72 是否支持（如 style 里的 `pointerEvents` 需 0.71+，可用）
5. React 18/19 共有的 hooks 语法可放心使用；不要依赖 React 19 的 cleanup 语义差异
6. **安全区布局走 `@components/safe-area-view`**：Android 旧架构挂载原生 `SafeAreaView` 时可能同步等待布局 500ms。双端仅从 `@utils/thirdParty/safe-area` 获取窗口测量能力。

## 封装偏好

尽量把版本 / 平台差异封装成函数或组件内部实现（如 `@utils`、`@utils/worklets`、平台后缀文件 `.ios` / `.android` / `.web`），业务与逻辑层只调用统一 API，不在业务代码里散落平台 / 版本判断。
