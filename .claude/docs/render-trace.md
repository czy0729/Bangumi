# Render Trace 可避免更新处理

## 采集口径

- 面板「可避免」= `hasAvoidableProps`：存在同值 props 渲染，或最后一条 props 变化的 `changes` 全部命中 `函数重建|内联函数|值相同`
- 原始数据在 umami `GET /api/trace/history` 的 `records[]`，按 `key` 聚合；`changes` 里的 `×N` 是全局累计次数，不是单次渲染的重叠数；`changes` 输出全部变化的 props 字段，超过 120 段截断，末尾以 `…+N` 标记剩余段数
- 先看命中组件数与来源字段，判定是否伴随真实数据变化；热/warn 里的挂载与父级带动不算可避免

## accessibilityState 新引用

- 来源是 RN `TouchableWithoutFeedback`：每次渲染 `cloneElement` 直接子节点，注入新建的 `accessibilityState: {}`、responder handlers、`accessible`/`focusable`
- 给子节点传稳定 `accessibilityState` 无效，会被 `cloneElement` 覆盖
- 修复：TWF 与自定义（`observer`/`memo`）子节点之间插一层 host `View`/`Animated.View`，让注入落在 host 上；TWF 直接包 host View 的情况不用改
- 仓库内所有直接用 RN TWF 的地方按此检查

## 函数 / 匿名函数重建

- `useCallback(() => ..., deps)` 的匿名箭头被记为「匿名函数重建」，deps 变化就算一次。**不要改成具名函数骗过判定**，匿名写法保留
- 真正稳定引用的做法：
  - 回调读取会变的 getter（如 `$.url`）时，在回调体内实时读 `$.url`，deps 只留稳定的 `$`，不要闭包捕获 getter 值
  - 传给下层的渲染函数（如 `headerRight`）：内容拆成独立 `observer` 子组件，父级 `useCallback(() => <Child />, [])`，子组件自己读 store 响应变化
- 伴随真实变化的重建是误报（布局切换的 `isList`、搜索词变化导致 URL 真的变了），不要改业务代码

## 数据引用抖动

- 优先在 mobx 层收窄 computed 依赖到原始值（见 [store.md](./store.md)）；依赖原始值的 computed 已按依赖缓存，引用稳定
- 组件内派生对象/样式需要稳定引用时，deps 能用原始值枚举（如 `[borderRadius]`）就用 `useMemo`，不用更复杂的 `useStableValue`
- `useStableValue` 仅用于 deps 不便枚举的场景（如多组 `stl(...)` 合并）；不能用来掩盖 computed 的引用抖动

## 样式键 lint

- `bangumi/no-unused-style-key` 只静态识别 `styles.key`；动态 `styles[\`container${...}\`]` 配合 `as keyof typeof styles` 会漏检，改成显式 `styles.containerXxx` 引用
- IDE 诊断可能是过期的；用 `npx eslint <file>` 直接验证

## 其他

- 不要为消除警告删除样式：定位样式被误删时先确认用途，恢复而不是删除（历史移除可能是回归）
- 抽公共表达式为局部变量（如重复的 `stl(...)`），不要在多处重写
- 内层 `Flex` 只用于套一层布局时去掉，用 `flexStyle()` / `flexStyle({ justify: 'center' })` 合并到外层 `View` 的 style
