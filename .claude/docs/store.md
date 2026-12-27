# MobX Store 规范

## Store 继承链

```
State → Computed → Fetch → Action
```

- **State**（extends `@utils/store`）— observable state、init()、save()、readStorage()
- **Computed**（extends State）— @computed 派生数据
- **Fetch**（extends Computed）— API 请求 → setState() + save()
- **Action**（extends Fetch）— 业务逻辑

`userStore` 的继承链为 `State → Computed → Progress → Fetch → Action`。`src/stores/user/progress.ts` 处理在看列表与章节进度。写入前等待缓存读取，按账号、令牌和请求顺序校验结果；仅确认真实为空时清空已有记录。

## 节流句柄

页面请求冷却、配额与定时器规范见 [throttle.md](throttle.md)。页面 store 基类 `state.ts` 持有一个集中在 `throttle.ts` 工厂中创建的 `throttle` 实例，继承链上的 fetch/action 通过 `this.throttle` 访问，不在子类中分散声明冷却字段或新增继承层。

## Store 文件拆分

每个 store 目录包含：`index.ts`、`state.ts`、`computed.ts`、`fetch.ts`、`action.ts`、`common.ts`（解析器）、`init.ts`（初始状态）、`types.ts`

## 大文件二次拆分（链式中间类）

单文件超过 400 行红线时，按领域切成子目录中的中间类文件，继承链接力，对外导出不变：

```
store/
├── computed.ts          # 聚合入口: export default class Computed extends Derived {}
├── computed/
│   ├── base.ts          # extends State
│   ├── meta.ts          # extends Base
│   └── ...
├── fetch.ts             # 核心请求, extends fetch/extend
└── fetch/
    ├── oss.ts           # extends Computed
    └── ...
```

规则：
- 中间类文件只做「方法搬家」，函数体逐字不变；被调用者所在类必须位于调用者祖先方向（链序 = 依赖序）
- 每个新文件自带裁剪后的 import 子集，基类导入指向上一环（`import Oss from './oss'`）
- 纯函数工具拆为目录 + `index.ts` 再导出（如 `store/utils/`），消费方 `from './utils'` 零改动

已应用：`home/subject/store`（computed/ fetch/ action/ utils/ 四组）、`home/v2/store`（computed/ action/ utils/ 三组）、`discovery/word-cloud/store`（computed/ 一组：base/meta/comment/collection）

## 18 个 Domain Store

| Store | 职责 |
|-------|------|
| `calendarStore` | 放送日历 |
| `collectionStore` | 用户收藏 |
| `discoveryStore` | 发现/搜索 |
| `monoStore` | 人物/制作人员 |
| `otaStore` | OTA 数据 |
| `rakuenStore` | 超展开（论坛） |
| `searchStore` | 搜索 |
| `smbStore` | SMB 网络文件 |
| `subjectStore` | 条目（动画/书籍/游戏） |
| `systemStore` | 系统设置 |
| `tagStore` | 标签 |
| `themeStore`（别名 `_`）| 主题/样式 |
| `timelineStore` | 时间线 |
| `tinygrailStore` | 小圣杯（股票游戏） |
| `uiStore` | UI 状态 |
| `userStore` | 用户认证 |
| `usersStore` | 其他用户信息 |

全局初始化：`src/stores/global.ts` → `GlobalStores.init()`

## computed 依赖与引用稳定

computed 的缓存条件是「依赖未变」，不是「输出值相同」：依赖一变就重算，重算出的新数组/对象与旧值引用不同，下游 props 会被判定为变化。项目自研 mobx（`src/utils/thirdParty/mobx`，生产构建恒用）与官方 v6.12.3 语义一致：

- 依赖未变 → 返回同一引用；依赖变了 → 一定产生新引用，即使内容完全相同
- 默认 `equals` 是 `Object.is`，对数组 / 对象必然判定不等
- 无观察者时（`inBatch === 0 && observers_.size === 0`）不缓存，每次读取都重算

因此：

- **跨层传递时不要把数组 / 对象当作依赖**：computed 内部对数组做 `some` / `filter` / `length` 读取是正常的，只要自身产出原始值；问题出在把它**原样传给下游 computed / 函数，或作为 props 传出** —— 上游数组内容没变但引用重建（`state` 浅响应重新赋值、上游 `filter` / `map` 重建）就会逐层穿透，下游跟着重算。先在上游派生为原始值（`boolean` / `string` / `number`）再传：

  ```typescript
  // 反例: 内部只用 tags 判断里番、用 sites 过滤站点, 传数组导致引用变化就重算
  getOnlineOrigins({ type, nsfw, tags: this.tags, sites: this.state.bangumiInfo.sites })

  // 正例: 依赖收窄为原始值, 内容不变则值不变, computed 不会向外传播变化
  getOnlineOrigins({ type, isHanime: this.isHanime, legalSites: this.legalSites })
  ```

- **computed 里内联派生的原始值也要提取成独立 computed**：在 getter 里直接写 `this.titleLabel.includes('小说')`、`this.list.some(...)` 之类，依赖仍是整个字符串 / 数组，无关变化照样重算；把派生结果提到独立 `@computed` 返回 `boolean` / `string` / `number`，让下游只依赖原始值：

  ```typescript
  // 反例: onlineComicOrigins 依赖整个 titleLabel 字符串
  getOriginConfig(subjectStore.origin, this.titleLabel.includes('小说') ? 'wenku' : 'manga')

  // 正例: 布尔派生独立成 computed, 标题无关变化不再触发源头重算
  @computed get isWenku() {
    return this.titleLabel.includes('小说')
  }
  getOriginConfig(subjectStore.origin, this.isWenku ? 'wenku' : 'manga')
  ```

- 判断标准：**返回值要作为 props 传给组件的 computed，它依赖链上的入参不应是数组 / 对象 / 元素**（自己内部读数组派生原始值不受此限）
- 集合类数据用 `join(',')` 这类字符串化输出，比数组引用比较可靠
- **不要为了「值相同复用引用」在 getter 里另加内容指纹缓存**（手写 `stable()` 之类），应把依赖收窄到原始值解决根因


