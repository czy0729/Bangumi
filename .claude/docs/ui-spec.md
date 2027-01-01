# 客户端 UI 规范

适用于 `src/screens/` 与 `src/components/` 通用界面（`tinygrail/` 另见 [tinygrail-ui.md](./tinygrail-ui.md)）。参考：[每日放送](../../src/screens/discovery/calendar/index.tsx)、[目录详情工具栏](../../src/screens/discovery/catalog-detail/component/tool-bar/index.tsx)。

**先复用 `@components` / `@_` / `@styles` 的现成组件与 token，不重写同类 UI；新增共享组件放 `src/components/` 并同步本规范。** 纯视觉改造不改业务名称、跳转、权限、确认和埋点。

## 1. 视觉方向

- 浅色白底、扁平内容优先；暗色按 `_colorDarkModeLevel1` 卡片 + `colorBg` 深井分层，深黑用 `_.deep()`。白底不挖灰井、不叠阴影。
- 粉色 `colorMain` 表达品牌、选中与主强调；蓝色 `colorPrimary` 表达链接与信息；`colorSuccess` / `colorWarning` / `colorDanger` 只表达语义状态。文字层级 `colorTitle` → `colorDesc` → `colorSub` → `colorDisabled`，图标 `colorIcon`。
- 层级靠 `Text` 的 `type` / `size` / `bold` 与留白区分；次要设置收进工具栏或头部的一个入口，不逐项铺按钮。
- 颜色统一走 `_.select()` / `_.memoStyles()`，不手写色值。

## 2. 页面结构

- 页面：`Page` + `HeaderV2` + `HeaderPlaceholder` + `<Component id='screen-xxx'>`，模板见 [screen.md](./screen.md)。
- 头部：标题居中；右上保留 1～2 个核心动作，更多放三点或 `HeaderV2Popover`；头背景与滚动容器同色，加载 / 空数据前先铺底色避免白闪。
- 工具栏：主筛选横排用 `ToolBar`。少量文字操作用三点菜单，需要图示或连续调整多项时用滑杆按钮打开 `ActionSheet`，见[工具栏与设置面板](#工具栏与设置面板)。
- 菜单：`Popover` 契约见 [popover.md](./popover.md)；文案承载状态，不依赖 Android 不渲染的 `icon` / `checked`。
- 列表：长列表用 `ListView`，分页用 `PaginationList`；空数据 / 无结果 / 加载 / 失败分开呈现（无结果给恢复动作）。刷新保留内容与位置，切换 Tab 列表回顶；底部留白 `paddingBottom: _.bottom`。
- 分页 Tab：`TabView` / `TabBar` 保活传 `keepDistance={1}`、`lazy`；已知宽度传 `initialLayout` 避免首帧跳动。参考 [每日放送单日栏](../../src/screens/discovery/calendar/component/list/tabs.tsx)。

## 3. 主题与布局

- 安全区使用[双端安全区组件](./component.md#安全区)。已有头部占位或底部独立留白时，排除对应方向。
- 条目缩略框与贴贴浮层使用 [根视图锚点](../../src/utils/ui/anchor.ts)。直接点击取本次事件的 `pageX/pageY`，无有效坐标时取窗口中心，菜单选中时测量原按钮上下沿。横向保留左右固定位置，纵向按安全区与浮层高度翻转。缩略框距触点上方 20dp、下方 24dp；贴贴距触点上方 10dp、下方 40dp，距菜单按钮 8dp。

取 `@styles` 与 `@stores` 的 `_`，定义见 [colors.ts](../../src/styles/colors.ts)、[layout.ts](../../src/styles/layout.ts)。

- 颜色：浅色页面底 `colorPlain`、边界 `colorBorder`；暗色 `_colorPlain`、`_colorDarkModeLevel1` / `_colorDarkModeLevel2`、`_colorBorder`；选择用 `_.select(light, dark)`。
- 实时毛玻璃用 `@_` 的 `BlurView`，前景放在 `children` 内。安卓转场中新页面先显示主题底色，栈顶稳定后再采样，关闭时使用 `fallbackStyle` 或主题底色。安卓毛玻璃贴边铺满，边界由原生镜像采样处理，不加纯色收边或像素偏移。
- 间距：两侧 `_.wind`（手机 16，平板居中），刻度 `_.xs` / `_.sm` / `_.md` / `_.lg` / `_.space`，工具类 `_.mt/mb/ml/mr` 等。
- 容器驱动布局：新组件 / 新页面优先用 `@components` 的 `Layout`、`Container`、`Grid`、`SplitView`（见 [component.md](./component.md#容器驱动布局components-的-layout)），按自身容器宽度决定留白、列数和单双栏，不在组件内自行读取全局窗口；手机与平板差异继续由 `Container` 的内容策略和全局主题 token 承担，迁移前旧页面的 `_.wind` / `_._wind` 保持原样。
- 圆角：`_.radiusXs` / `radiusSm` / `radiusMd` / `radiusLg`（6 / 8 / 12 / 16）。
- 适配：**待迁移旧页面**沿用 `_.window`、`_.isPad`、`_.isLandscape`、`_.num()`、`_.r()`、`_.ios()` / `_.android()` / `_.web()`；新增内容不要新增散落的 `Dimensions` / `Platform.OS` 读取，优先使用容器布局组件。
- 文字：统一 `@components` `Text`（`type` / `size` / `bold` / `numberOfLines`），跟随字体缩放与简繁设置；不直接用 RN `Text`，不手写 `color` / `fontFamily`。
- 样式：主题依赖用 `_.memoStyles()`，静态用 `_.create()`；布局用 `Flex` / `Flex.Item`；样式数组用 `stl()`；属性顺序见 [code-style.md](./code-style.md)。

### 卡片圆角与整页视觉对齐

新增或调整卡片时，以当前页面的内容边界、字号和主题为基准。并排卡片按信息层级分档，嵌套元素按内距对齐。以下为海报型页面的参考值，已有专用布局沿用本页约定。

- **对齐线**：横幅、入口网格、状态行、分区标题、首张封面共用内容左边界；标题操作区、末张封面滑到底后对齐右边界。横滑尾部留白扣除末项自带间距。网格等分容器可用宽度，图标与标题共用中心线。
- **垂直间距**：区块间 `_.lg`，标题到内容、同组卡片行间 `_.md`，图文间 `_.sm`，紧凑图文间 `_.xs`。相邻区块只由一侧提供间距；隐藏某排时不留空槽。时间轴等连续结构按步长扣除两端半个卡间距，定位与布局共用同一内距。
- **圆角**：主视觉 24、横幅 20、中卡 `_.radiusLg`、小卡 `_.radiusMd`、紧凑标签 `_.radiusXs`。同一层级的横图、竖图、方图保持相同半径。封面、占位、渐变共用外层裁切，等尺寸叠层使用相同半径。
- **同心圆角**：内层紧贴同一角的两侧等距时，内半径取 `max(0, 外半径 - 内缩距离)`，内缩含描边；同一角采用相同曲线风格。文字按视觉留白排版，不套用圆角公式。圆形头像、胶囊和独立悬浮按钮保留原形。精确半径见 [Squircle](./component.md#squircle-精确圆角)。

[发现页](../../src/screens/discovery/index/component/)基准：使用 `_.windSm` 与 `_.windowSm.contentWidth`，手机竖屏页边距 16、频道间距 32、频道内行距与横向卡间距 16。频道标题 20 加粗，右侧箭头垂直居中。封面使用 `CoverBlur` 封面色渐变，文字用 `__plain__`，音乐条目为方图，其他高宽比 1.38。

| 元素 | 宽度 | 圆角 | 内容对齐（手机竖屏） |
| --- | --- | --- | --- |
| 年鉴横幅 / 更多 | 沿用横幅尺寸 | 20 | 同行等高，内描边扣除外框宽度 |
| `CoverLg` | 100% | 24 | 左右、底部 16；信息 13，标题 22，最多两行 |
| `CoverSm` | 34% | 16 | 左右、底部 8；信息 10，标题 12，最多两行 |
| `CoverXs` | 25% | 12 | 左右、底部 6；头像 20、圆角 6，间隔 4，右侧条目名 8，最多两行 |
| `CoverToday` | 92 | 12 | 左右、底部 8；标题 11，最多两行；时间轴卡间距 12 |

## 4. 常见组件

- 开关：`Switch` 在 iOS 和 Android 共用 56×25 轨道和白色胶囊滑块，点击热区高度 44，按压时轻微放大，支持横拖，纵向让给滚动。Web 保留圆形滑块。
- 页面 / 头部：`Page`、`HeaderV2`、`HeaderV2Popover`、`HeaderPlaceholder`、`Component`。
- 基础：`Text`、`Flex` / `Flex.Item`、`Touchable`（V2 默认防连点，`delay={false}` 允许连续点击，`withoutFeedback` 关闭视觉反馈）、`Iconfont`；点击热区尽量不小于 44×44 或加 `hitSlop`。
- 输入框：`Input` 的 `style` 设置外框尺寸、边框和间距，`inputStyle` 设置文字。V2 单行默认原生居中，显式行高放在 `inputStyle`；多行按行高 × `numberOfLines` 分配文字区，外框另计内边距与边框，指定总高度时优先使用总高度。
- 工具栏 / 菜单：`ToolBar`（`Popover` / `Icon` / `Touchable`）、`Popover`、`Modal` / `ModalView`。
- 移动端居中 `Modal`：`src/config/app.ts` 的 `MODAL_FADE_PRESET` 默认 `classic`，从 1.05 回落至 1（500ms），放大至 1.05 退场（250ms），Android 前景首次入场延后 60ms，用二次缓出淡入 440ms，退场时线性淡出 190ms。退场中重开不延迟。其余透明度变化与缩放同曲线。`quick` 从 1.035 回落至 1（280ms），缩小至 0.975 退场（180ms），前景淡入 / 淡出 200 / 150ms，遮罩 200 / 180ms。两者均在首次有效布局后入场，键盘避让用 `translateY`，iOS 毛玻璃独立调强度。
- 动作面板：`ActionSheet` 统一 `size='auto' | 'medium' | 'large'`，默认 `auto`。`auto` 首次按内容测量并锁定，最高窗口高度 80%；`medium`、`large` 固定为窗口高度的 60%、80%，展示期间内容变化不改变面板高度。搜索过滤结果使用 `auto`。设置项关联内容使用 `SettingCollapse` 原位展开，不驱动面板增高。顶部把手可拖动，内置列表回顶后继续下拉才移动面板；业务自带列表传 `scrollEnabled={false}` 和固定规格，仅把手接管拖动。保留底部「收起」入口。
- 列表 / 状态：`ListView`、`PaginationList`、`EmptyGuide`、`Empty` / `EmptyCompact`、`Loading`、`Skeleton`、`Image`。
- 横向遮罩：开启后，测量前默认显示右侧渐隐，测量完成后按实际滚动范围渐隐。
- 横向列表：启用 `onMore` 的 `HorizontalList` 保留「更多」按钮。原生端滑到末尾继续左拉，竖排「查看更多」距右缘至少 `_.wind`，箭头与文字未满 60dp 时为灰色，达到阈值立即切为粉色，箭头由 ← 翻至 →，松手跳转。回拉至阈值内立即恢复灰色；取消手势或惯性触底不跳转。
- 导航 / 切换：`TabView`、`TabBar`、`SegmentedControl`。Android 主 Tab 可在主题设置启用实验导航，使用实色分组操作与悬浮底栏。底栏按宿主安全宽度等分，热区最小 48，窄屏横滚，大字放不下时单列当前完整名称。页面保留原有尾部填充，宿主只补遮挡差额。
- 反馈：`@utils` 的 `info` / `feedback` 与 Toast；先完成业务逻辑再打点 `t()`。

### 工具栏与设置面板

- **文字菜单**：少量独立操作用透明三点 `ToolBar.Popover`（`md-more-vert`）。`data={$.toolBar}` 的文案写 `标签〔当前状态〕`，`onSelect={$.onToolBar}` 按 `startsWith(TEXT_MENU_xxx)` 分派。见 [三点菜单约定](./screen.md#工具栏设置菜单三点) 和 [目录详情](../../src/screens/discovery/catalog-detail/component/tool-bar/more.tsx)。
- **筛选取舍**：按页面主要操作决定哪些筛选常驻，低频条件和浏览设置收进面板。候选项多或动态生成不代表低频：[人物作品](../../src/screens/home/works/component/tool-bar/index.tsx) 保留排序和动态职位，[目录](../../src/screens/discovery/catalog/component/tool-bar/index.tsx) 保留模式、条目类型和年份，仅将关键字移入面板。头部菜单不重复提供面板设置。
- **设置入口**：布局预览、多项开关等连续操作用右侧双滑杆 SVG，透明底、`_.colorDesc`，带操作名称和至少 44×44 的点击热区。左右操作区等宽，左侧可放搜索、清除等快捷操作，无操作时保留空位；中间筛选独立居中，空间不足时居中换行。见 [每日放送工具栏](../../src/screens/discovery/calendar/component/tool-bar/index.tsx)。
- **图标对齐**：与 `HeaderV2Popover` 上下排列时，按图形中心和可见宽度对齐。头部边距 6、按钮宽 36，中心距右边 24；工具栏两侧各留 48，宽屏也以页面边缘为准。双滑杆沿用三点的 22 基准尺寸、字号调整和平板增量，图形含描边占画布宽度的 2/3，默认约 14.7。见 [滑杆图标](../../src/screens/discovery/calendar/component/tool-bar/more.tsx)。
- **设置层级**：设置行、分组与面板共用 `SettingText`。一级标题 `heading` 14 粗体，二级 `subheading` 13 粗体，卡片 `option` 14，标签 `chip` 13，说明 `description` 和操作 `action` 12。字号随主题调整，业务不传字号、字重或颜色；状态用 `tone`，只有字体、图示等效果预览可自绘内容。
- **图示选择**：设置页和工具栏面板共用 `ItemSettingBlock` 和 `ItemSettingBlock.Item preview`，卡间距默认 `_.md`，多列紧凑组用 `compact`。等宽卡片上图下文，沿用原版透明底、`_.radiusMd` 圆角、`_.colorSuccess` 选中描边和 `radio` 的 `checked` 状态。灰阶骨架图或业务预览只展示内容，卡片间距和选中反馈由公共组件提供。见 [排行榜设置](../../src/screens/discovery/rank/component/options/index.tsx)。
- **设置行**：`ItemSetting` 统一标题、说明、间距与子项缩进。独立开关用 `switchRow` + `Switch`，开关不缩放、不加负边距；帮助和开关分别响应，窄屏或辅助大字号时操作区下移。特殊规则常驻说明，检查状态和错误另起一行。
- **乐观更新**：设置面板挂在页面 Provider 内、可切换内容之外。卡片选中态、受控开关和触觉反馈先响应，面板内容独立订阅，渲染后再提交会触发列表重算或页面切换的设置。不等待关闭，不逐项弹提示。见 [放送设置](../../src/screens/discovery/calendar/component/options/index.tsx)。
- **面板筛选**：`ItemSettingBlock.Chip` 沿用灰底和常规字重，选中只增加与图示卡片相同的绿色细框。分组标签直接点选，长组默认展示两行，折叠时保留选中项，包括[目录](../../src/screens/discovery/catalog/component/options/filter-key.tsx)从搜索页带入的自定义关键字。右侧滑杆仅在当前模式下有已提交的非默认面板筛选时高亮。面板内重置只恢复面板筛选的默认值，保留工具栏条件和浏览设置。
- **提交时机**：工具栏主筛选沿用原有即时操作。面板内的布局和开关在渲染后短延迟合并生效，不提前提交筛选。收起时按最终筛选条件一次性更新本地列表或发起查询，改回原值不触发更新。见[排行榜](../../src/screens/discovery/rank/store/action.ts)和[关联系列](../../src/screens/discovery/series/store/action.ts)。
- **状态一致性**：面板仅覆盖待提交字段，其余实时读 Store。卡片传明确选项，开关用回调目标值，延后执行时不取反。互斥选项用 `Pressable` 接收连续点选，按字段保留最后值，改回原值撤销该项。合并更新并保存，重复值不写入。关闭或卸载先提交剩余变更并清理调度，旧批次、迟到的确认或失败回调不得覆盖新选择。显隐和待提交值不持久化。异步操作失败时，仅将仍属该批次的字段回退到已确认值。
- **底部间距**：这类设置面板用 `contentContainerStyle={_.container.bottom}`，在滚动内容末尾与固定「收起」按钮间留 `_.bottom`，高度由标准规格包含；小屏可滚动到底。按钮自身安全区独立处理，不额外叠加占位。

## 5. 开发边界

- 组件组织、类型注释、hooks 见 [component.md](./component.md) / [screen.md](./screen.md)；页面只做业务编排，纯 UI 组件不读 store。客户端页面不引小圣杯 `Grail*` / 专属 token。
- `observer()` 追踪 store，不用 `useMemo` 缓存 store 派生数据；向下传的事件回调用 `useStableFn`，仅作 hook 依赖或延后执行需旧数据时才用 `useCallback`；渲染期不直读 `ref.current`。
- 列表项、`ListHeaderComponent`、传给 `memo` 的 props 保持引用稳定；长列表优先 `estimatedItemHeight` / 虚拟化。
- 连点、重复提交、失败重试、键盘遮挡、弹层叠层有明确行为；平台差异按 [compatibility.md](./compatibility.md) 封装，渐变用 `@components` `LinearGradient`。
- 文件头注释与 `@Last Modified time` 按仓库口径维护。

## 6. 验收清单

- [ ] 整页对照标题、入口、状态行、首卡与横滑末卡的左右边界；隐藏一排、缺头像、长标题时，间距和文字基线稳定。
- [ ] 平滑圆角开关、方形 / 圆形头像分别检查；同层圆角一致，嵌套等距，渐变不露边，头像与卡片的点击区域互不遮挡。

- [ ] 浅色 / 暗色 / 深黑对照；无硬编码色值；首帧与加载背景不白闪，头与滚动区同色。
- [ ] 窄屏、横屏、平板、字体放大、长文案不截断关键信息、不顶动内容，底部不被安全区 / 底栏遮挡。
- [ ] 空数据、无结果、加载、失败重试、刷新保留状态、Tab 切换回顶、分页无跳位、图片占位与缺图兜底。
- [ ] 连点、重复提交、返回 / 取消、键盘遮挡、三端弹层展示关闭；埋点在业务逻辑之后。
- [ ] 受影响文件 ESLint、`yarn lint:structure`、相关测试通过；公共组件检查紧凑与完整调用处；双端版本按 [compatibility.md](./compatibility.md) 核对。
