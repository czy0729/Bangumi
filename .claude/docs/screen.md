# 页面（Screen）规范

> 全局风格规则（observer 包裹、`import type`、样式数组 `stl()` 等）见 [code-style.md](./code-style.md)，本文不重复。
>
> 新建或重构通用客户端页面时，先按 [客户端 UI 规范](./ui-spec.md) 选择页面结构、主题 token 和公共组件，并按文末清单验收。
>
> 新建或重构 `src/screens/tinygrail/` 页面时，参照 [小圣杯 UI Spec](./tinygrail-ui.md) 选择页面骨架、配色和公共组件，并按文末清单验收。多功能资产页采用紧凑总览 → 独立全屏 → 顶部文字切换（第 4 节 `GrailNavigation`），仅渲染当前功能，不使用 TabView。请求、草稿和确认流程留在业务层。

## 目录结构

```
screen-name/
├── index.tsx           # 页面组件
├── types.ts            # Ctx / Params 类型
├── hooks.ts            # useXxxPage() 初始化 hook
├── ds.ts               # COMPONENT 名称常量
├── styles.ts           # 页面级共享样式 (可选, 页面根 index 使用)
├── store/
│   ├── index.ts        # ScreenXxx 类（extends Action），定义 init() / unmount()
│   ├── state.ts        # State extends Store<typeof STATE>，observable(STATE)
│   ├── computed.ts     # Computed extends State，@computed get
│   ├── fetch.ts        # Fetch extends Computed，异步请求
│   ├── action.ts       # Action extends Fetch，业务逻辑
│   └── ds.ts           # NAMESPACE / RESET_STATE / EXCLUDE_STATE / STATE
├── header/             # 页面头部组件（独立目录，不内联在 index.tsx）
│   ├── index.tsx
│   ├── ds.ts
│   └── styles.ts
├── component/          # 页面私有子组件（访问 Store）
│   └── xxx/
│       ├── index.tsx
│       ├── hooks.tsx   # 组件内逻辑（含 JSX 用 .tsx，纯逻辑用 .ts）
│       ├── utils.ts    # 组件内纯函数
│       ├── ds.ts
│       └── styles.ts
└── components/         # 页面内纯 UI 小组件（不访问 Store）
    └── yyy/
        ├── index.tsx
        ├── types.ts
        └── styles.ts   # 可选，无样式时省略
```

## types.ts

页面内跨文件复用的类型（数据模型、定位参数、编辑表单项等）统一放页面 `types.ts`，store 与组件从各自目录 `import type` 引用，不要内联在 `store/action.ts` 等使用处。

```ts
import { GetRouteParams, WithNavigation } from '@types'
import Store from './store'

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>
export type Params = GetRouteParams<RouteXxx>
```

## hooks.ts

```ts
import { useInitStore } from '@stores'
import { usePageLifecycle } from '@utils/hooks'
import Store from './store'
import { Ctx } from './types'

export function useXxxPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { id, $ } = context
  usePageLifecycle(
    {
      onEnterComplete() {
        $.init()
      },
      onLeaveComplete() {
        $.unmount()
      }
    },
    id
  )
  return context
}
```

- 默认用 `onEnterComplete`。Android 等当前页面入场 `transitionEnd`，聚焦后 650ms 未收到事件则兜底；失焦暂停等待，重新聚焦后继续，卸载取消，每次挂载只执行一次。iOS / Web 保持 JS 空闲后延迟 240ms。
- 6 个底部 tab 根页面（`discovery/index`、`timeline/v2`、`home/v2`、`rakuen/v2`、`user/v2`、`tinygrail/index`）用 `onEnter`：这些页面要靠 `init()` 里的本地存储恢复上次的 tab/板块，延后会先渲染默认板块再跳转
- 其它需要「挂载即请求」的场景也用 `onEnter`：如新建吐槽页要在用户立即提交前拿到表单授权码，`onEnterComplete` 延后会落进「获取表单授权码失败」分支

## index.tsx

```ts
import { observer } from 'mobx-react'
import { Component, StoreContext } from '@stores'
import { useXxxPage } from './hooks'

/** 页面描述 */
function ScreenXxx(props: NavigationProps) {
  const { id, $ } = useXxxPage(props)
  return (
    <Component id='screen-xxx'>
      <StoreContext.Provider value={id}>
        <Page />
        <Header />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(ScreenXxx)
```

## store/ds.ts

```ts
import { COMPONENT } from '../ds'

export const NAMESPACE = `Screen${COMPONENT}`
export const RESET_STATE = { ... }
export const EXCLUDE_STATE = { ... }  // 瞬态，不持久化
export const STATE = { ...RESET_STATE, ...EXCLUDE_STATE, _loaded: false as Loaded }
```

## Store 继承链

```
State → Computed → Fetch → Action → ScreenXxx
```

每个文件只做一件事：state.ts 声明 observable 状态，computed.ts 做派生，fetch.ts 请求数据，action.ts 处理用户操作，index.ts 定义 init()/unmount()。

## 子组件访问 Store

```ts
import { observer } from 'mobx-react'
import { rc } from '@utils/dev'
import { useStore } from '@stores'
import { COMPONENT as PARENT } from '../ds'
import { Ctx } from '../types'

export const COMPONENT = rc(PARENT, 'Info')

/** 组件描述 */
function Info() {
  const { $ } = useStore<Ctx>(COMPONENT)
  return (
    // JSX
  )
}

export default observer(Info)
```

页面和子组件统一使用命名函数声明 + 底部 `export default observer(Xxx)` 导出。

## 子组件 Props 类型规范

子组件 `types.ts` 的 `Props` 按以下优先级编写：

### 1. 能从上层 Pick 则 Pick

结构与父级类型一致或为其子集时，用 `Pick` 派生，不重复声明：

```ts
// grid/list/types.ts
import type { Props as GridProps } from '../types'

export type Props = Pick<GridProps, 'title'>
```

交叉写入的自有 key 单独加注释：

```ts
// empty/types.ts
import type { Props as ListProps } from '../list/types'

export type Props = Pick<ListProps, 'title'> & {
  /** 当前列表条目数 */
  length: number
}
```

上级没有独立 Props 类型时，最常见的场景是**接收上级展平的数据模型条目**（List 里 `{...item}` 透传），此时从共享数据模型 `Omit` / `Pick` 派生，不手写一份字段相同的镜像类型；回调签名优先复用组件库已有的 prop 类型：

```ts
// item/types.ts —— 上级 List 直接展开 OriginItem 条目
import type { InputProps } from '@components'
import type { Keys, OriginItem } from '../../types'

export type Props = Omit<OriginItem, 'desc'> & {
  /** 源头类型 */
  type?: Keys

  /** 输入框聚焦时滚动到可视区 */
  onScrollIntoViewIfNeeded?: InputProps['onScrollIntoViewIfNeeded']
}
```

- 数据模型缺失实际数据携带的字段时（如 `iconSquare`），把字段补进数据模型，而不是在子组件 Props 里凭空手写
- 上级自身没有可 Pick 的类型（页面无 props、上级 Props 只有一个回调字段）时，才按第 2 条手写

### 2. 不能 Pick 则保留手写，key 必须有字段注释

父级为可选字段 / 子级要求必传、或子级接收展平标量等无法 Pick 时，保留手写类型；每个自写 key 都要有 `/** */` 字段注释。**不要**写「为何不 Pick」之类的类型级说明注释：

```ts
import type { SubjectId } from '@types'

export type Props = {
  /** 条目 Id */
  subjectId: SubjectId

  /** 已看集数 */
  epStatus: string | number
}
```

### 3. 格式

首个字段的注释可紧贴 `{`，后续字段的注释与上一个字段之间必须空一行（与全局声明注释规则一致）。

## 页面风格要求

- headerRight 等回调用 `useCallback` 包裹：

```tsx
const handleHeaderRight = useCallback(
  () => <IconHeader name='md-info-outline' onPress={handlePress} />,
  []
)

return <Header title='标题' hm={HM} headerRight={handleHeaderRight} />
```

- 埋点 `t()` 置后：先执行核心业务逻辑（如 alert、导航），后执行 `t()` 埋点调用

## 工具栏设置菜单（三点）

少量文字选项合并到工具栏末尾的三点菜单。需要图示或连续调整多项时，用[滑杆入口与设置面板](./ui-spec.md#工具栏与设置面板)。

面板入口放在 `component/tool-bar/more.tsx`，`component/options` 挂在页面 Provider 内、列表外。`showOptions` 放入 `RESET_STATE`，待提交值用独立的 `observable.box`，不参与持久化。关闭和卸载时清理定时器并提交剩余设置，卸载不触发查询或回顶。参照[标签条目](../../src/screens/home/tag/store/action.ts)和[关联系列](../../src/screens/discovery/series/store/action.ts)。

三点菜单示例：

```tsx
// component/tool-bar/more.tsx
function More() {
  const { $ } = useStore<Ctx>(COMPONENT_MORE)
  return (
    <ToolBar.Popover
      data={$.toolBar}
      icon='md-more-vert'
      iconColor={_.colorDesc}
      iconSize={16}
      type='desc'
      transparent
      onSelect={$.onToolBar}
    />
  )
}
```

- 三点按钮传 `transparent`，不带背景
- 菜单数据放 `store/computed.ts` 的 `@computed get toolBar()`，文案拼成 `标签〔当前状态〕`：`` `${TEXT_MENU_LAYOUT_SHORT}${withSplit(isList ? TEXT_MENU_LIST : TEXT_MENU_GRID)}` ``
- 状态写进文案，不用 `icon` / `checked` 表达：Android 原生菜单不渲染 `icon`，且勾选只适合同类互斥项，混放开关时无法表示「正序/倒序」这类二值状态
- 分派放 `store/action.ts` 的 `onToolBar(title)`，按 `title.startsWith(TEXT_MENU_xxx)` 分支，不用下标（菜单增删项不影响逻辑）
- 标签用 `@constants` 的 `TEXT_MENU_*`；其中 `布　局` 的全角空格是给「三字项 + 两字项」混排对齐用的，菜单内各项等长时改用页面 `ds.ts` 中不带空格的自定义文案
- 参考实现：`screens/user/v2/component/tool-bar/more.tsx`、`screens/discovery/catalog-detail/component/tool-bar/more.tsx`

## 页面区块（component/xxx/）双组件模式

滚动密集页面（如条目页）的区块采用 Wrap + 内容组件两层结构，配合 React.lazy 分包，是 `observer` 通则的**合法例外**：

```
component/ep/
├── index.tsx     # EpWrap: function + useStore + observer；读 show* 守卫显隐、组装数据、注册 ref
├── ep.lazy.ts    # export default lazy(() => import('./ep')) —— 代码分割
├── ep.tsx        # 内容组件: memo(function Ep(...) {...}, DEFAULT_PROPS, COMPONENT_MAIN)
└── ds.ts         # COMPONENT_MAIN = rc(COMPONENT)、DEFAULT_PROPS(含 FROZEN_FN 兜底)
```

- Wrap 是 store 连接点：早退（模块隐藏）、派生选择逻辑都在这层
- 内容组件保持 **props 驱动 + memo 浅比较**，不接 store；由上层保证 props 引用稳定
- 区块锚点统一用 `component/block-anchor`（`<BlockAnchor title={TITLE_X} onBlockRef={onBlockRef} />`），不要手写 `useCallback` + `<View ref collapsable>` 样板
- 新增区块遵循此模式；不要把内容组件改成 observer 直连 store（会破坏浅比较优化）
- 例外：`component/head/`（条目头部）、`component/series/`（系列条目）采用单层结构 —— `index.tsx` 以 `observer` 直连 store，派生逻辑放同目录 `hooks.ts` / `utils.ts`，视觉子组件（`title` / `meta` / `release` / `relation` / `series-link`）保持 props 驱动；仅适用于无 `React.lazy` 分包的轻量区块，其余区块仍按上面两层模式

## 敏感标签过滤（条目页第三方标签）

条目页底部四个第三方标签块（`component/tags/block/`，`path` = `Anime` / `Game` / `Manga` / `Wenku`）在 `userStore.isExtremeLimit` 为真时，统一走 `isSensitiveTag()` 过滤：

- 判定实现在 `src/utils/subject/sensitive-tag.ts`，三档匹配：**子串包含**（绝大多数词）、**整串相等**（`肉` / `变态` / `正太` / `触手` / `强制`，子串会误伤 `肉鸽` / `生肉` / `变态王子与不笑猫` 等）、**ASCII 单词边界**（`ntr` / `sm` / `3p`，会误伤 `LapinTrack` / `PLAYISM` / `d3p`）
- 四个块一视同仁，**不要**再按 `path` 区分；`path` 只用于跳转
- 「四块」指条目页标签区实际渲染的 4 个 `<Block>`（`component/tags/tags-list/index.tsx`），与 `src/utils/subject/` 下的 9 个频道目录无关：找ADV / 本子 / 三次元 / 音乐频道不渲染第三方标签块，它们用各自 ds 的 `TAGS` 做筛选 chip；但词表来源覆盖全部频道目录
- 词表增删后必须跑 `src/utils/subject/__tests__/sensitive-tag.test.ts`：它以 typerank 五类全量标签（4776 条）为语料，断言命中集合与人工确认清单**完全一致**（多一个即误伤，少一个即漏词）
- 题材义标签（`BL` / `百合` / `耽美` / `后宫` / `纯爱` / `一般向`）与资源义标签（`生肉`）一律不遮

## 页面内组件规范（components/）

纯 UI 小组件放 `components/`，不访问 Store（这是它与 `component/` 下子组件的唯一区别）。目录结构、类型定义（`PropsWithChildren<WithViewStyles<{}>>`）、样式（`stl()`）、命名函数 + `export default observer()` 写法均同 [component.md](./component.md)。
