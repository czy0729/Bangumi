# 代码规范

- 一个文件没必要不超过 400 行，超了就拆
- 嵌套没必要不要超过 4 层

# 提交描述规范

- 格式为 `- [功能块] xxx`（功能块如 文档 / 组件 / 重构 / 依赖 / 词云 等，取自最近提交惯例）
- 尽量简洁，用自然语言概括改动本身，不关心代码层面细节

# 注释规范

- **文件头注释框：元信息之后空一行写文件职责描述**，描述紧贴 `*/` 收尾，可多行（续行与首行对齐）。新建文件一律带上；存量文件未带的不必回填，编辑该文件时顺手补即可。先例见 `src/utils/thirdParty/protobuf/index.ts`：
  ```typescript
  /*
   * @Author: czy0729
   * @Date: 2023-12-07 21:42:04
   * @Last Modified by: czy0729
   * @Last Modified time: 2026-08-30 07:30:00
   *
   * native 端入口: 资源加载 (assets.ts) + 缓存去重 (cache.ts) + 解码 (decoder.ts)
   */
  ```
- `/** */` 块注释上面如果有内容（非空白行），必须空一行隔开
- 类型定义中，每个属性的 `/** */` 注释前也需要空一行，仅首个属性（上方为 `{`）可紧贴；**联合类型逐成员注释同理，成员的 `/** */` 注释上方必须空一行**（成员较多或注释较长时，优先用类型头部 `/** */` 破折号列表描述各成员）
- **hooks 返回对象时，每个 key 都必须加 `/** */` 注释**（返回 `as const` 或条件提前返回的对象同样适用）
- **函数参数说明写在函数头 JSDoc 的 `@param name 说明` 中（不带类型标注，类型由 TS 提供）**，不在签名内联给参数写 `/** */`。先例见 `constants/api/tinygrail.ts`：
  ```typescript
  /**
   * 创建冰山委托
   *
   * @param monoId 条目 Id
   */
  export const iceberg = (monoId: MonoId) => {}
  ```
- 内容口径（不写口语化 / 动机叙述 / 劝导式 / 自证式注释，行内注释仅保留非直观约束）见根目录 `AGENTS.md`「注释规范」
- 文案与注释一律短句直述，不铺垫、不复述需求、不写解释性长句；一条约束一句说完

# 类型规范

- **不允许使用 `interface`**，统一使用 `type` 定义类型
- 优先查找并复用项目中已有的类型定义，避免重复定义
- **子组件 / hook 参数优先 `Pick` 上层类型**：能从上层的 `Props` Pick 就不重复定义（`Pick<Props, 'a' | 'b'>`），必选性不同用 `Required<Pick<...>>`，字段不同用 `Override`，样式用 `WithViewStyles`；只有语义或必选性不同才本地定义。详见 [component.md](./component.md)「类型定义规范」
- 类型定义应放在文件顶部导入语句之后
- 内联类型仅用于简单、一次性使用的场景
- **必须使用 `import type`**：TS 类型直接用 `import type` 引入
- **样式与路由类型优先从 `@types` 引入**，不要直接从 `react-native` 引：
  - `ViewStyle` / `TextStyle` = `@types` 中的宽口径别名（`StyleProp<RNViewStyle>` 等），RN 原生窄型仅在 reanimated 的 `AnimatedStyle<T>` 等需要具体对象型的场景使用（可别名引入，如 `ViewStyle as RNViewStyle`）
  - 组件 `style?: ViewStyle` 用 `WithViewStyles<>` 组合；带导航参数的组件用 `WithNavigation<>`
  - children 一律用 React 的 `PropsWithChildren<>`
- **遗留类型 `Fn` 与 `AnyObject` 已从 `@types` 移除**（2026-09 清理）：禁止再使用，回调一律写具体签名（如 `() => void`、`(res?: unknown) => void`、复用 `TouchableHandlePress`），动态数据袋用 `Record<string, any>` 等内联结构
- **云快照（`@utils/kv` 读写的 OTA 数据）类型一律用 `ResultData<T>`**（`@utils/kv/type`，等价于 `T & { ts?: number }`），不手写 `T & { ts?: number }`：
  - 读取写 `get<ResultData<X>>(key)` / `gets<ResultData<X>>(keys)`
  - store 保存快照时，先在页面 `types.ts` 用 `ResultData<...>` 定义快照类型（如 `type OtaChannel = ResultData<Partial<Channel>>`），state 再引用
  - `ts` 由 `ResultData` 提供，业务类型里不再重复声明；上传用 `update(key, omit(data, [...瞬态字段]))` 剔除 `_loaded` 等本地字段

# 代码风格（全局）

- 所有组件统一用 `observer()` 包裹，**不使用** `useObserver` 或 `ob`
- 性能优化推荐依赖 MobX observer() 自动追踪，默认不手写 React.memo / useMemo
  - store 派生数据每次渲染直接计算即可，useMemo 缓存 store 派生值可能滞留旧数据（原因见 component.md「observer 组件内不要用 useMemo 缓存 store 派生数据」）
  - **例外**：滚动密集页面的区块内容组件（见 screen.md「页面区块双组件模式」）使用项目封装的 `memo(props, DEFAULT_PROPS, COMPONENT_MAIN)` + props 驱动；此类组件内部的 useMemo 若服务于稳定引用可保留
  - **例外**：为传给 memo 组件而稳定组件内派生对象/样式引用时，用 `useMemo`（deps 写齐实际依赖项，不限原始值，引用稳定的样式对象亦可；不要为同样效果改用 `useStableValue`）
- useCallback 用于稳定引用
- **`use*` 函数禁止在条件提前返回之后调用**：`if (...) return null` 之后不要再调用任何 `use*` 函数（含纯函数），避免日后函数内引入真实 hook 时触发 Rules of Hooks 崩溃。提前返回应放在所有 `use*` 调用之后
- **`memoStyles()` 不是 `use*`，不受上一条约束**：`_.memoStyles()` 返回的是普通函数，调用它只是取一份 `StyleSheet`；组件内有提前返回时应放在提前返回之后，避免无渲染的分支也生成样式（见 [component.md](./component.md)「样式规范」）。不要为了「与 `use*` 对齐」把它提到提前返回之前，审查时也不要按 `use*` 报此问题
- 每个组件/页面通过 `ds.ts` 导出 `COMPONENT` 常量标识自身，子组件用 `rc(PARENT, 'Name')` 生成
- Store 访问：页面通过 hooks 解构 `{ id, $ }`，子组件通过 `useStore<Ctx>(COMPONENT)` 获取
- `StoreContext.Provider` 在页面 index.tsx 中提供，子组件通过 context 消费
- **JSX 文件不要写 `import React from 'react'`**：项目使用 automatic JSX runtime（expo `jsx: react-jsx`），多余的 React 导入会触发 `noUnusedLocals` 的 TS6133
- **6 个底部 tab 根页面入口用深路径引 `Component` / `Page`**（`@components/component`、`@components/page`），不要为了导入整齐合并成 `@components` barrel：这些页面在冷启动时加载，barrel 会拉入整个组件库。详见 [architecture.md](./architecture.md)「导入约定（首屏）」

# React Native 规范

- **触摸事件必须在同步代码中提取数据**：RN 触摸事件（`onTouchMove` 等）的合成事件对象会被重用回收，在 `requestAnimationFrame` / `setTimeout` / `Promise` 等异步回调中访问 `e.nativeEvent.touches` 会得到 `null`。先同步提取，再进异步回调：
  ```typescript
  const handleTouchMove = useCallback((e: any) => {
    const touch = e.nativeEvent?.touches?.[0]
    if (!touch) return
    const { pageX, pageY } = touch  // 同步提取

    requestAnimationFrame(() => {
      // 使用已提取的 pageX, pageY（此处再读 e.nativeEvent 已被回收）
    })
  }, [])
  ```

- **页面底色是 `colorPlain`（浅色为纯白），不是 `colorBg`**：`Page` 在 iOS 用 `_.container.plain`，浅色页面即白底。因此浅色下卡内分隔靠「描边 + 白底」，不要在白底上挖 `colorBg` 大灰井或叠白卡片 + 阴影（两者都不可见）；暗色相反，靠「level1 卡片 + `colorBg` 深井」分层，阴影无效可省略
- **覆盖组件默认样式必须用同名具体键，不要用简写**：RN 样式数组按下标合并，`padding` 简写与组件内部的 `paddingHorizontal` / `paddingVertical` 是不同 key，且 Yoga 中具体边优先于简写——`padding: 0` 压不住自带的 `paddingHorizontal: _.wind`。要覆盖就写同名键（如 `paddingHorizontal: 0`）
- **样式对象内属性按「布局 → 尺寸 → 间距 → 文字 → 填充 → 修饰」从上到下书写**，即先写决定盒子如何被放置与占位的属性，再写内容（文字），然后是容器的视觉填充，最后写裁切阴影等修饰，一组内固定先后：

  1. 布局参与：`flex` / `alignItems` / `justifyContent`
  2. 定位：`position` → `zIndex` → `top` / `right` / `bottom` / `left`（偏移仅 absolute 时出现，紧跟定位）
  3. 尺寸：`width` → `height`
  4. 间距：`padding`（全 → 轴向 → 单边）→ `margin`（全 → 轴向 → 单边）
  5. 文字排版：`fontFamily` → `fontSize` → `lineHeight` → `color` → `textAlign`（内容在前，容器 paint 在后）
  6. 背景：`backgroundColor`
  7. 边框与圆角：`borderWidth` → `borderColor` → `borderStyle` → `borderRadius`
  8. 修饰收尾：`overflow` → `transform` → `..._.shadow`

  ```typescript
  export const memoStyles = _.memoStyles(() => ({
    dot: {
      position: 'absolute',   // 定位
      zIndex: 1,
      top: 6,
      right: 6,
      width: 6,               // 尺寸
      height: 6,
      backgroundColor: _.colorSuccess,  // 填充
      borderRadius: 6,        // 圆角
      overflow: 'hidden'      // 修饰收尾
    },
    form: {
      paddingVertical: 16,    // 间距: 先 padding 后 margin
      paddingRight: 8,
      paddingLeft: 16,
      marginBottom: _.sm,
      backgroundColor: _.colorBg,
      borderWidth: 1,
      borderColor: _.colorBorder,
      borderRadius: _.radiusSm,
      overflow: 'hidden'
    },
    input: {
      width: '100%',          // 尺寸
      paddingVertical: 8,     // 间距
      paddingHorizontal: 12,
      fontFamily: _.fontBoldFamily,  // 文字在背景前
      color: _.colorDesc,
      ..._.fontSize14,
      backgroundColor: _.select(_.colorPlain, _._colorDarkModeLevel2),  // 背景
      borderWidth: _.select(1, 0),
      borderColor: _.colorBorder,
      borderRadius: _.radiusXs,
      overflow: 'hidden'
    }
  }))
  ```

# 模块级缓存规范
- **Map / Set 缓存需要上限时，统一使用 `@utils/cache` 的 `ensureCacheLimit(cache, maxSize)`**，在每次 `set` / `add` 之后调用即可（FIFO 淘汰最早条目，单次只淘汰 1 条）；禁止自建「超过上限就删除」的私有工具函数或 LRU 类
- **数组缓存需要上限时，统一使用 `@utils/cache` 的 `ensureArrayLimit(list, maxLength)`**，原地 `splice` 从尾部裁剪并返回同一引用；MobX observable 数组需在 `runInAction` 内调用
- decode / 映射 / 去重等纯函数级缓存优先做成「模块级 Map + `ensureCacheLimit`」，缓存 key 要包含会影响结果的全部输入（如屏蔽词列表需加入内容指纹，修改后缓存自动失效）

# MobX 规范

- **MobX store 属性若作为 hooks 依赖，必须先解构**：`systemStore.setting.xxx` 需要进入 `useMemo` / `useEffect` / `useCallback` 的依赖数组时，先在组件顶层解构为局部变量再使用，不要在依赖数组中内联 `systemStore.setting.xxx`：
  ```typescript
  const { s2t: s2tEnabled } = systemStore.setting
  const labels = useMemo(() => ..., [action, s2tEnabled])
  ```
- 解构命名需避开已导入的符号：如 `s2t` 是导入的转换函数，设置项解构时应重命名为 `s2tEnabled`，避免遮蔽
- **禁止在 computed / derivation 中原地修改 observable 数组**：`.sort()`、`.reverse()` 等会 mutates in-place，必须先 `.slice()` 或 `[...arr]` 拷贝后再操作，例如 `arr.slice().sort(...)`
- 同理避免 `.splice()`、`.push()`、`.pop()` 等原地修改 observable 数组的操作
- 如果 `.filter()` / `.map()` 的源是 observable 数组，其返回值已经是新数组，可安全使用 `.sort()`；但如果源是其他 computed 返回值，需先 `.slice()`
- **`computedFn` 统一从 `@utils/computed-fn` 导入**，禁止直接从 `mobx-utils` 导入。项目自定义的 `computedFn` 内部通过 Proxy 自动补齐可选参数，避免原版 DeepMap 因 `arguments.length` 不一致而崩溃（`DeepMap should be used with functions with a consistent length`）
- **跨层传递 computed 结果时不要传数组 / 对象**：computed 内部读数组派生原始值（`some` / `length`）是正常的；把数组 / 对象原样传给下游 computed / 函数或作为 props 传出，上游引用重建会逐层穿透导致整链重算。先派生为 `boolean` / `string` 等原始值再传，集合类用 `join(',')` 输出。反例与自研 mobx 的缓存语义见 [store.md](./store.md)「computed 依赖与引用稳定」
