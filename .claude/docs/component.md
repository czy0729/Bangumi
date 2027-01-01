# 可复用组件（components/）规范

> 页面内私有组件规范见 [screen.md](./screen.md)
> Popover 三端实现与 Android 原生菜单契约见 [popover.md](./popover.md)

## 目录结构

```
component-name/
├── index.tsx       # 主组件（函数组件 + observer()），只编排 hook 返回值 + 渲染
├── types.ts        # 所有类型定义（Props + hook 参数 + 事件类型 + 内部类型别名）
├── styles.ts       # StyleSheet + memoStyles()
├── hooks.ts        # 组件专属 hooks
├── utils.ts        # 工具函数（纯函数，供逻辑测试）
└── ds.ts           # 常量（调试常量 / 模块级常量）
```

## 安全区

- `@components/safe-area-view` 的 `SafeAreaView` 用普通 `View` 叠加数值型 padding。`edges` 默认四边，空数组不加边距。原生 `Modal` 的全屏根容器传 `modal`，按弹窗窗口测量；Portal 共用宿主安全区。
- `@_` 的页面封装保留 `forceInset`，默认不留顶部。`@utils/thirdParty/safe-area` 仅提供测量用的 `SafeAreaProvider`、`useSafeAreaInsets`、`useSafeAreaFrame` 和类型。

## 关键模式

`FixedTextarea` 的 `onSubmit` 失败返回 `false`，成功返回 `true` 或成功回调。回调在正文与目标版本检查后执行，仅 `current` 为真时可清理表单或跳转。回调异常不改变提交结果。

- 所有组件为**函数组件**，包裹 `observer()`
- Props 类型使用 `WithViewStyles<>`、`WithNavigation<>` 组合
- 样式用 `_.memoStyles()` 缓存（theme-aware）
- 样式合并用 `stl()` 工具函数
- 组件包裹 `<Component id='...'>` 调试壳
- 设置页与工具栏面板共用 `@_` 的 `ItemSetting`、`ItemSettingBlock`、`ItemSettingSegmented` 和 `SettingText`。`sub` 表示二级，`switchRow` 扩展开关交互与自适应布局。文字层级由 [SETTING_TEXT](../../src/screens/_/item/setting/ds.ts) 定义，业务只传语义和内容。
- `ItemSettingBlock.Item` 的 `preview` 接收 `list` / `grid` / `pagination` / `continuous` 或自定义图示。`ItemSettingBlock.Filters` 管理标签分列、选中、展开与重置；多组筛选用 `ItemSettingBlock.Section` 包裹 `Filters sub`。业务传标签、索引、回调及可选计数，`pinned` 指定折叠时同时保留的已提交项。 `compact` 用于长列表单行左对齐，`ItemSettingSegmented` 统一固定宽度与暗色轨道。
- 横向 `ScrollView` 与 `HorizontalList` 共用左右遮罩：测量前默认显示右侧渐隐，测量完成后按实际溢出切换；初始水平偏移取 `contentOffset.x`。
- `HorizontalList` 的 `onMore` 与区块「更多」按钮共用稳定回调。原生端手势绑定在遮罩内的滚动节点，独立于 `onEndReachedOnce`；不传时保留普通滚动。
- 开关用 `Switch`，传 `checked`、`onChange(next)`、`accessibilityLabel` 和稳定的 `testID`；`busy` 仅表示阻塞校验，校验期间显示已确认值。无处理器按禁用处理。iOS 和 Android 共用自绘轨道，Web 使用 `button`。拖动仅预览，松手后由页面回写 `checked`。
- 渐变统一使用 `@components` 的 `LinearGradient`，不直接引用 `expo-linear-gradient`：内部自动细分色标，色相差较大时沿色相短路线插值，`hue={false}` 可退回线性插值，`rawStops` 直接使用原始色标、不细分（如 Skeleton 扫光，见 `components/linear-gradient`）；颜色仅支持 hex / rgb / rgba / transparent / black / white，其他写法（如 `hsl()`、其他具名色）原样透传不插值

小圣杯跨页面的主题、排序、文字导航 `GrailSectionNav` / `GrailNavigation`、分页分类 `GrailTabs`、工具栏 `GrailToolBar`、操作标签 `GrailChip`、提交按钮 `GrailSubmit`、宝石滑条 `GrailSlider` 和折叠区 `Details` 放 `@tinygrail/ui`，组件各自一个目录，页面负责当前视图、返回、请求和提交；组合方式见 [小圣杯 UI 规范](tinygrail-ui.md#4-常见组件怎么选)。

## InView 新旧版切换

- `src/components/in-view-v2/active.ts` 统一导出，`./index` 为新版，`../in-view` 为旧版。普通导出、直引和懒加载共用该入口。
- 两版共用 `in-view/context` 和 `InView.y`。新版按页面 `state` 共享 `visibleBottom` 订阅，同坐标分组，越线后单次激活。
- 普通模式的占位尺寸由外层样式提供；`keepMounted` 保留子树，只延迟消费 Context 的图片。未传 `y` 时测量的是父容器内的坐标。

## HeaderV2 与 ListView 的滚动进度联动

- `ListView` 的 `scrollOffset` 传入 SharedValue 后，由 UI 线程通过原生滚动事件持续写入列表滚动偏移；仅在 `onScroll` 为函数或未传时生效，函数回调仅保留基础滚动字段（`contentOffset` / `layoutMeasurement` / `contentSize`），其它处理器回退原列表路径。
- `HeaderV2` transition 模式可传 `transitionProgress`（0~1）直接驱动渐显和标题位移，不传时沿用 `fixed` 切换触发 160ms 动画；Web 端继续使用原有 `fixed` 路径。
- `fixed` 保留为业务状态（状态栏、按钮颜色、交互），只在跨越阈值时同步，不参与动画逐帧更新。
- `header-v2/hooks` 的 `useHeaderScroll($)` 封装上述节奏：返回 `scrollOffset`（传 ListView）与 `transitionProgress`（传 HeaderV2），页面入口在 Web 端传 `undefined` 走原路径。

## Android 嵌套滚动头部

- `NestedScrollParallaxHeader` 以外层 `NestedScrollViewHeader` 的实测高度减 `stickyHeight` 作为折叠距离。背景、遮罩、用户信息和导航由 Reanimated 监听同一原生事件，`fixed` 仅在吸顶状态变化时通知 JS。
- `headerRef` 提供外层定位方法（`true` 吸顶、`false` 展开），卸载时回传 `null`。Android 的 `@sdcx/nested-scroll` 补丁提供 `setCollapsed` 命令；旧客户端缺少命令时只定位内层列表。内层偏移从工具栏起算，不含头部折叠距离。

## Squircle 精确圆角

- `Squircle` 默认按尺寸和 `radius` 档位计算平滑圆角。指定 `exactRadius` 时，数值 `radius` 直接作为裁切半径，平滑曲线以短边一半为上限；布尔值保留自动档位，`false` / `0` 不裁切。关闭平滑圆角时沿用普通圆角。
- `Avatar` 可透传 `exactRadius`，圆形头像设置仍优先。外层已裁切的封面、占位和渐变共享同一轮廓。布局与内外半径关系见 [卡片圆角与整页视觉对齐](./ui-spec.md#卡片圆角与整页视觉对齐)。

## Image 新旧版切换

- `src/components/image-v2/active.ts` 是唯一全局入口，当前直接导出新版 `./index`；确认稳定后删除旧实现。
- 页面从 `@components` 导入 `Image`。组件内部需要相对路径直引时指向 `image-v2/active`，普通导出和懒加载也走这个入口。直接导入 `image` 或 `image-v2` 会固定版本。
- 新版 `image-v2/index.tsx` 统一渲染分支，`hooks/` 负责加载、重试和尺寸测量，`engine/` 按平台适配 Expo Image、FastImage 和 Web。两版共用 `image/` 下的类型、样式、骨架屏、交互容器及 CDN 错误记录，切换版本不会清空这些记录。
- 新版字符串地址按归一化直连地址区分图片，保留查询参数。原生渐显只在首次加载成功时播放，交互层变化不重挂图片。iOS 使用 Expo Image `transition`，Android 使用 RN Animated 原生驱动，时长共用 `engine/fade.ts` 的 `FADE_DURATION`。
- 首页列表与网格通过 `useSkeletonScroll` 和 `SkeletonScrollContext` 分别控制扫光。快速滚动时保留静态底色，图片照常加载。
- 新版换图后旧请求回调失效。`onLoad` 仅表示成功；`onError` 第二个参数的 `willRetry` 表示是否继续退避重试；`onLoadEnd` 在成功或不再重试时触发，中间回退和等待重试不触发。

## Touchable 新旧版切换

- `src/components/touchable/index.tsx` 统一普通导出、直引和懒加载。导出路径 `../touchable-v2` 为新版，`./legacy` 为旧版。
- 两版共用类型、热区、无反馈组件和 iOS / Web 透明度反馈。新版 Android 按下时按比例降低透明度，松手恢复最新样式值，`useRN` 切换为原生 `TouchableOpacity`。

## Android 主导航切换

- `src/components/main-navigation/` 的 `MainNavigation` 常驻主 Tab 宿主；`systemStore.navigationRedesign` 控制局部样式和交互，不替换 Navigator、页面或列表。开关关闭时不订阅减少动态效果。
- `FloatingBar` 读取实际路由，和旧版共用 `navigations/tab-bar/press.ts`。`Toolbar` 使用 `LogoHeader` 的原有操作槽；仅带顶部背景的主分类栏调整短线，沿用原位置插值。
- 原有导航模糊偏好不随实验修改。新版移除顶部和底部采样层。

## 实时背景毛玻璃

- 页面用 `@_` 的 `BlurView`，组件内部用 `@components/blur-layer/surface`，两端共用 `style`、`tint`、`intensity`、`children`。`fallbackStyle` 指定安卓关闭时的样式。条目预览用 `alwaysBlur` 独立于安卓毛玻璃开关，原生模糊不可用时回退到主题底色。`@components` 的 `BlurView` 专用于图片虚化。
- `Provider` 内的 `BlurHost` 常驻。安卓只采样稳定的原生栈顶 `Screen`，排除 Portal 和模糊容器子树；页面不创建采样根，不直接引用 `expo-blur`。
- 页面内与毛玻璃并列的遮罩用 `BlurForeground` 作为容器，安卓开启毛玻璃时排除其前景内容，其他情况等同 `View`。

## Input 新旧版切换

- `src/components/input/index.tsx` 统一普通导出、直引和懒加载。导出路径 `../input-v2` 为新版，`./legacy` 为旧版。两版共用 `InputProps` 和 `InputInstance.inputRef`。
- V2 受控输入以 `value` 为准，非受控文本由原生维护。`showClear` 在 iOS 单行走原生，其余场景自绘。多行清空按钮对齐首行。

## Text 新旧版切换

- `src/components/text/index.tsx` 统一普通导出、直引和懒加载。`Text`、默认导出与 `getTextStyle` 同行切换，`../text-v2` 为新版，`./legacy` 为旧版。两版共用类型、字体初始化和 `LineHeightIncreaseContext`。
- V2 的 `0 < lineHeight ≤ 2` 按调整后字号乘比例，再加额外行高；默认值和大于 2 的数值沿用 `text/utils` 的计算。`getTextStyle` 返回共享样式数组，按只读使用。
- 开启自动排版时，连续字符串和数字一起处理，不跨行内组件。可点击文字默认允许原生高亮，调用方可覆盖 `suppressHighlighting` 和断行策略。

## observer 与 memo 的选择

组件级包裹方式取决于组件是否**直接读取可观察值**（store / 主题）：

- **读取可观察值**（如 `systemStore.setting.xxx`、`_` 主题值）→ 包裹 `observer()`。`observer` 内部是「`React.memo` 浅比较 + 可观察值追踪」，能响应 store 变化，是 `memo` 的超集。
- **纯转发 props、不读任何 store** → 包裹 `memo()`。不读取可观察值时 `observer` 退化为纯 `memo` 行为，`memo` 更轻（不引入 mobx 追踪依赖）。

判断标准：组件体（含调用的派生计算）是否出现 `systemStore.*`、`_`、`userStore.*` 等可观察值读取。例如：

- `cover/cover-image` 只把 props 转发给 `Image`/`Squircle`，用 `memo`
- `cover/disc` 读取 `_.radiusSm`，用 `observer`

要点：

- `memo` 浅比较对字符串/数字按**值**比较（稳定生效），对对象按**引用**比较——传内联对象会让任何 memo 失效，样式应传 `styles.xxx` 稳定引用
- 若组件未来可能直接读 store，直接先用 `observer` 亦无性能代价

## 失焦门控（Tab 保活下的常驻副作用）

底栏 tab 与页面内二级 Tab 都会保活，组件不能只靠卸载来停止副作用：

- 需要「页面聚焦 && 应用在前台 && 所在 Pager 场景聚焦」时用 `useActive()`（`@utils/hooks`）：blur 时同步置 false，能在 `freezeOnBlur` 冻结前完成最后一次渲染；不要改用 `useIsFocused`（blur 延迟到切页动画后，冻结的树内 setState 不生效）
- 无限循环动画：`useEffect` 内以 `active` 为条件启停（停时 `cancelAnimation` 再归位），不能只依赖卸载清理
- 轮询 / 定时器：以 `active` 作为启动条件；多实例共享的全局定时器沿用引用计数清理
- 页面内 TabView 传 `keepDistance={1}`：`|i - index| <= 1` 的场景保活，更远的场景卸载内容（外层页容器必须保留，Pager 子节点数量恒定）；跨级跳转期间区间自动扩展到目标页
- Android 的 `nested-scroll` 页面给 `NestedScrollParallaxHeader` 传 `lazyDistance={1}`，未激活页用占位 View 保号（`lazy-load-view` 的 `placeholder`）

## observer 组件内不要用 useMemo 缓存 store 派生数据

两个机制的冲突：

1. `observer()` 追踪渲染期（含 `useMemo` 回调执行期间）的所有可观察值读取，store 变化时通过自身订阅触发组件重渲染
2. `useMemo` 按 **deps 引用浅比较**决定重算——而 deps 只能写组件 props / 局部变量

结果：把「调用 store 方法的派生计算」包进 `useMemo` 后，store 更新（如点赞乐观更新）→ observer 正常触发重渲染 → 但 deps 未变 → **返回缓存里的旧数据，UI 停留在过期状态**。且被追踪的可观察源藏在调用链深处（如 `rakuenStore.likesList()` 内部读取），deps 无法枚举完整。

规则：

- ❌ 不写：
  ```tsx
  const likesList = useMemo(() => rakuenStore.likesList(topicId, id) || [], [topicId, id])
  ```
- ✅ 正确：store 派生数据**每次渲染直接计算**，失效交给 observer 细粒度追踪（这也是全局规范「不使用 useMemo」的同一原因）
  ```tsx
  const likesList = rakuenStore.likesList(topicId, id) || []
  ```
- 派生计算本身很廉价，真正的开销在子树渲染——全局依赖 `observer()` 自动优化即可；仅在 screen.md「页面区块双组件模式」等例外场景才引入 `memo`
- 纯事件回调（`useCallback`）不受此限制，正常使用

## 复合组件（子组件独立文件夹）

当组件拆分出多个子组件时（如 `hold-menu`、`scroll-view/mask`），每个子组件独立成文件夹，文件夹内 `index.tsx` 用 `export default` 导出组件，私有样式放该文件夹的 `styles.ts`，专属逻辑抽成 `useXxx.ts` 自定义 hooks：

```
hold-menu/
├── index.tsx           # 入口, 导出默认组件与外部类型
├── context.ts / ds.ts / types.ts / utils.ts   # 共享模块
├── provider/
│   ├── index.tsx           # default export
│   ├── useMenuController.ts
│   └── styles.ts
├── hold-item/
│   ├── index.tsx           # default export
│   ├── useItemAnimation.ts
│   ├── useItemGesture.ts
│   └── styles.ts
├── menu/
│   ├── index.tsx           # default export
│   ├── useMenuAnimation.ts
│   ├── styles.ts
│   └── menu-item/          # 更深层的私有子组件同理
│       └── index.tsx       # default export
└── backdrop/
    ├── index.tsx           # default export
    └── styles.ts
```

- 子组件一律 `export default`，hooks 用具名导出
- 组件直接以真实名称声明 `function X(...)`，末尾 `export default memo(X)` 包裹导出，**不要多包一层**（不做 `function XComponent` + `const X = memo(XComponent)` 的中间命名）；仅对外入口组件用 `observer()` 包裹（如 `HoldMenuProvider`）
- **例外**：子组件若**直接读取可观察值**（`_` 主题值、store 字段），按「observer 与 memo 的选择」规则应改用 `observer()`——如 `scroll-view/mask` 读取 `_.isPad`/`_.wind`/`_._wind` 故用 `observer(Mask)`
- 子组件内不写调试埋点；`ds.ts` 在无使用时不导出 `COMPONENT`
- 子组件 Props 类型提取到各自文件夹 `./types.ts`，每个 key 带 `/** ... */` 注释，回调字段放 type 末尾
- **模块级常量放该文件夹的 `ds.ts`**：非调试用途的常量（如 `GRADIENT_DIRECTION`）也放 `ds.ts`，避免散落在组件体内每次渲染新建对象
- 跨组件引用优先 `@components/*` 别名，避免深层相对路径（`../../../`）
- 共享常量/类型/工具仍放组件根目录（`ds.ts`/`types.ts`/`utils.ts`）
- **引入就近**：拆分出的子组件，其专属依赖（私有子组件、`ds.ts` 常量、`styles.ts`）要一起迁到与子组件同层或子组件目录内，不能留在上层再用 `../` 反向引入；依赖的层级只按复用范围定——只被单个子组件使用的放该子组件目录内，被同层多个子组件复用的放共同父层（与子组件同级）。读 store 的独立功能组件不属于某个子组件的私有依赖，按其功能归属放共同父层
  - 例：`header/right` 拆出后，其专属 `DATA` 从 `header/ds.ts` 迁到 `right/ds.ts`；`T2S` 作为读 store 的独立功能组件放 `header/t2s/`，由 `right` 用 `../t2s` 引入

## 类型定义规范

- **使用 `type` 而不是 `interface`** 定义 Props
- 导出名称统一为 `Props`
- style / children 等样式与路由类型优先从 `@types` 引入（见 [code-style.md](../code-style.md) 类型规范）：`WithViewStyles<>` 组合 style、`WithNavigation<>` 组合导航、`ViewStyle`/`TextStyle` 用宽口径别名、children 用 React 的 `PropsWithChildren<>`
- **所有类型一律放 `./types.ts`**：Props、hook 参数类型（`useXxxOptions`）、事件类型、内部类型别名都收进 `types.ts`，不写在 hooks.ts / 组件体内
- **优先 `Pick` 上层类型**：下层组件 Props / hook 参数能从上层的 `Props` Pick 就不重复定义（`Pick<Props, 'a' | 'b'>`）；只有语义或必选性不同（如上层可选、本层必填）才保留本地定义
- **共享类型别名抽到最上层**：跨层复用的字面量类型抽具名别名（如 `MaskColors = readonly [string, string, string]`）放根 `types.ts`，逐层 `import type` 复用，不重复字面量
- 每个类型字段带 `/** ... */` 注释，回调字段放 type 末尾
- 示例：

  ```typescript
  // types.ts
  import type { PropsWithChildren } from 'react'
  import type { WithViewStyles } from '@types'

  export type Props = PropsWithChildren<WithViewStyles<{}>>

  /** 遮罩渐变色 [左, 中, 右] */
  export type MaskColors = readonly [string, string, string]

  /** 水平渐隐遮罩参数 */
  export type UseHorizontalMaskOptions = Pick<Props, 'horizontal' | 'showMask'>
  ```

## ListView 版本入口

- `src/components/list-view-v2/enabled.ts` 的 `LIST_VIEW_V2` 统一切换普通导出、懒加载、本地分页参数和滚动锁，业务层从 `@components` 导入。旧版目录保留，V2 复用其公共类型、展示组件与滚动方法。
- V2 的 `estimatedItemHeight` 是行高，多列按行计算。普通纵向列表自动计入数字顶部留白和实测 Header；横向、倒序、分组及自定义测量沿用底层实现。数据源切换或整批重排时更新 `itemHeightKey`，本地分页同时接受 `resetKey`。追加分页保持标识不变。
- V2 中 `ListView`、`ScrollView` 与 `TabView` 按实例持有点击锁，释放时传入相同持有者。点击和导航仍读取 `uiStore.isScrolling`。

## hooks 规范

- 逻辑优先抽到 `hooks.ts` 自定义 hooks，组件体只做「hook 返回值组合 + 渲染」
- 含 JSX 的 hook 文件用 `.tsx` 扩展名（如 `ui/tabs/hooks.tsx` 的 `useRenderTabBar`），纯逻辑 hooks 用 `.ts`
- 一类状态机 / 一组回调封装一个 hook（如 `useScrollLock`），参数与返回值类型放 `./types.ts`（`useXxxOptions`）
- 组件目录下有 2 个及以上 hook 时收进 `hooks/` 文件夹并建 `hooks/index.ts` 统一导出；`yarn lint:structure` 检查此约定（`hold-menu` 等复合组件的子目录平铺专属 hook 为例外）
- 回调按「是否被当作 hook 依赖 / 是否需要延后执行的快照」二选一：事件回调往下传用 `useStableFn`，需要 deps 语义用 `useCallback`，判定见下节「useCallback 与 useStableFn 的选择」
- **渲染期不直读 `ref.current`**：ref 在渲染后才赋值，渲染期直读会得到 `null`。需要传给下层组件使用的值应暴露成「调用时懒读取 ref」的稳定函数（如 `useScrollViewRef` 返回 `scrollTo` 而非裸 ref）

### useCallback 与 useStableFn 的选择

`useStableFn`（`@utils/hooks`）引用永久不变、调用时执行最新一次渲染的实现；`useCallback` 引用随 deps 变化、函数体是建它时的闭包。

- 往下传给 `observer` / `memo` 组件的事件回调（`onPress` / `onSelect`）→ `useStableFn`
- 要作为其它 hook 的依赖；或**回调函数本身**被延后调用、且延后期间数据可能已换成另一条记录（菜单选中后回调、异步完成回调）→ `useCallback`
- 所在模块有单测时改用子模块导入 `import useStableFn from '@utils/hooks/useStableFn'`：桶文件会连带 reanimated，jest 侧无法转换其 ESM

注意：回调内部自己用 `requestAnimationFrame` / `setTimeout` 包一层不算延后调用（触发时闭包即最新），仍用 `useStableFn`。

判不准时优先 `useStableFn`。反例：事件回调写成 `useCallback` 会被上层重建的 deps 击穿；把「回调函数本身被延后调用」的写成 `useStableFn`，列表回收后会作用到另一条记录。

## 样式规范

- 无主题依赖的样式用 `_.create()` 创建，导出名称统一为 `styles`，消费端 `import { styles } from './styles'`
- 依赖主题（样式值使用 `_.select()`）才用 `_.memoStyles()` 创建，导出名称统一为 `memoStyles`
- 若 `memoStyles` 内没有任何 computed theme 值（如 `_.select`），会触发 `bangumi/require-computed-in-memo-styles` 警告，应改用 `_.create`
- `memoStyles()` 不是 Hook，不受 Rules of Hooks 约束（`use*` 必须保持在早退之前）；若有早退分支（如无条件直接 `return` 场景），**应放到早退之后**，避免无渲染时也生成样式。例外：早退分支自身要读样式（如 `return <Flex style={styles.loading} />`）时，取样式需留在早退之前
- 组件内部样式放在组件目录下的 `styles.ts` 中
- 共享样式放在上层目录的 `styles.ts` 中
- 样式数组必须用 `stl()` 包裹：

  ```tsx
  // ❌ 错误
  <Text style={[_.mt.sm, style]}>

  // ✅ 正确
  <Text style={stl(_.mt.sm, style)}>
  ```

- `stl()` 对同一组样式引用会复用同一个数组（引用稳定，利于 `React.memo` / `observer` 比较），因此**不要修改它的返回值**

## 容器驱动布局（`@components` 的 `layout`）

新布局优先通过局部容器测量获得可用宽度，不读取 `_.window` / `_.wind` / `_.isPad`。旧页面保留原写法逐步迁移。

- `Layout`：用 `onLayout` 测量自身尺寸，向子级提供 `LayoutContext`；`useLayout()` 返回 `{ width, height, breakpoint, measured }`。可嵌套，每一层独立。
- `Container`：按 `variant` 约束内容宽度并居中，实际测量放在任意分栏/窄容器里都成立。`variant` 为 `default` / `reading` / `list` / `grid` / `full`，默认手机 `compact` 留白 16，平板 `medium` / `expanded` 分别 24 / 32；`maxWidth` 按策略与档位组合取值（例如 `default` 在 `medium` / `expanded` 分别为 600 / 720），`padded={false}` 关闭留白，`maxWidth` / `gutter` 可覆盖策略值。子级经内部 `Layout` 拿到内容区宽度。
- `Grid`：传入 `data`、`renderItem`、`minItemWidth`、`gap`、`maxColumns`，按自身宽度自动计算列数与单元格宽度；`renderItem({ item, index, itemWidth, columns })` 使用 `itemWidth` 约束单元格。长列表需要虚拟化时用 `getGridMetrics()` 计算 `numColumns`（`ListView` 的 `numColumns` 仍需按行渲染），列数与宽度保持同一来源。
- `SplitView`：先分栏，再在各栏内用 `Container` 限宽。达到 `breakpoint`（默认 720）后按 `leftWidth` 分配左栏，优先保留 `minRightWidth`。任一栏无可用宽度时退回单栏。单栏由 `showRight` 选择可见栏，另一栏卸载；切换时持续可见的栏保留组件状态。选中项与窄屏导航由业务层管理。
- 布局 token 集中在 `src/components/layout/ds.ts`，纯计算在 `utils.ts`（有单测）；不要为单个页面复制断点或最大宽度数值。

## 禁止用 ts 抑制注释掩盖类型错误

- 不使用 `// @ts-ignore` / `@ts-expect-error` 掩盖**可修复**的类型错误，从根因解决
- 例：`LinearGradient.colors` 期望可变的 `string[]`，传入 `readonly` 元组报错时应 `[...colors]` 展开为可变数组，而不是加抑制注释

## 动画 / 静态 API 组件

原 ant-design 系组件（现位于 `src/components/<name>`）遵循的模式：

- **动画核心组件**独立成目录（如 `modal-view`），负责 Portal、遮罩、进出场动画（`withTiming`/`withSpring`），对外 UI 组件在之上组合（见 `modal/`）；动画逻辑抽 `hooks.ts`（如 `useModalAnimation`）。`timing` 的完成回调已在 JS 线程，按开合批次和最新目标过滤过期回调。`ModalView` 的 `fade` 和 `slide` 在卡片首次有效布局后入场，退场保留最后一次可见内容。`slide` 按布局计算屏外位移，遮罩与卡片共用进度，重列表可在 `onAnimationEnd(true)` 后挂载。`fade` 的 `renderSurface` 分别消费遮罩与前景进度；静态路径不传进度。
- `Expand` 默认按自然高度动态裁切，`mode='always'` 固定预览高度并保留入口。首帧限高并独立测自然高度，未溢出时解除限高且不显示入口。普通内容直接传子节点；按需渲染传 `full => ReactNode`，自动模式下预览放得下时加载全文再测高，`full` 不代表已解除裁切。`onExpand` 只在用户请求原地展开时触发一次，动画跟随内容高度，结束后停止测量。`onPress` 接管点击时不展开。
- `ActionSheet` 统一 `size='auto' | 'medium' | 'large'`，默认 `auto` 首次按内容测量并锁定；`medium` / `large` 为窗口高度的 60% / 80%。同一展示期间内容变化不改变面板高度，宽度变化会重新测量；手势与布局使用同一有效高度。原生端 `scroll/` 内组合 `Gesture.Native()` 与纵向 Pan，通过 `useScrollViewOffset` 读取列表位置，复用 `scroll-view` 的 `useScrollViewRef` 和 `useScrollLock`。手势、遮罩、按钮、返回键和 `show` 共用关闭入口，按展示批次过滤过期回调。`closeColors` 可单独指定「收起」按钮的底色和文字色。自带列表的面板使用固定规格并传 `scrollEnabled={false}`。
- 设置项关联内容用 `SettingCollapse`（`expanded` 受控）：首次展开不播放动画，主动切换时长抽 260ms / 收 200ms，整组高度、透明度、6px 位移协同；快速反向取当前位置，收起完成才卸载子内容，系统关闭动画时直接切换。父设置项与后续内容不参与动画，也不改变 ActionSheet 高度。
- 需要静态 API 的组件用 `api.tsx` 提供命令式入口，通过 `Portal.add` 挂载（见 `action-sheet/api.tsx` 的 `AntmActionSheet`）
- 纯逻辑抽到 `utils.ts`（如 `normalPercent`、`getUpdatedIndex`、`getPosition`），测试写 `__tests__/utils.test.ts`；hook 测试写 `__tests__/hooks.test.ts`，优先使用 `@testing-library/react-native` 的 `renderHook`，见 [testing.md](./testing.md) 的「hook 测试规范」
