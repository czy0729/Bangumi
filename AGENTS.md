# Bangumi32

bgm.tv (Bangumi) 第三方客户端，React Native (Expo SDK 58) 项目。作者: czy0729

## ⛔ 最高优先级：git 写操作须当次明确授权

未经用户**当次明确要求**，绝对禁止执行任何修改暂存区、工作区状态或版本历史的 git 操作：

- 禁止 `git add`、`git commit`、`git push`
- 禁止 `git stash`、`git restore --staged`、`git rm --cached`、`git checkout`、`git reset`、`git clean` 等一切触碰索引、工作区状态或历史的命令（`git stash` 曾两次误弹出用户遗留的旧 stash 造成工作区冲突）
- 所有改动只停留在工作区（unstaged），暂存与否完全由用户自己决定
- 用户要求"审查暂存代码"时，只读 diff 并给结论，不得顺手把修正并入暂存区

违反此条比代码写得差更严重。

## ⛔ 分叉前先对齐（Discuss Before Diverging）

- **思维链与前置侦察硬熔断**：当需求在产品意图、改动边界或架构方案上存在 ≥ 2 种合理解释时：
  1. **禁止在思维链中推演未确认分支**：每个候选方向仅用 1 句话概括分叉点与核心取舍，严禁提前设计各分支的实现细节、极端边界或顺手重构方案。
  2. **对齐前只读侦察最多 1 轮**：提问前最多执行 ≤ 3 次直接读文件，或 1 批并发只读子代理（research / Explore）核对代码现状。（需求明确时的并发全量侦察不受此限。）
  3. **零顺手扩写**：严禁脑补未提及的未来扩展需求，严禁捆绑"顺便清理周边代码"的改动。
- **单轮合并确认**（优先级高于多轮单问/禁菜单式的头脑风暴规则，如 superpowers:brainstorming）：除非用户明确要求开放式头脑风暴或交互式设计访谈（如 /grill-me），否则先用 2~3 句话同步已知代码事实，并在**同一轮**完成对齐：
  - **有限方案选择**（架构取舍、范围边界、执行模式）：主动调用结构化提问工具（ask_question / AskUserQuestion / AskQuestion）提供 2~4 个具体选项，推荐项标 `(Recommended)` 置顶；如需建议模型档位或执行模式，一并并入本轮。
  - **开放式目标澄清**（尚不清楚用户核心诉求）：仅用 1 句简明纯文本提问，不预设引导性选项。

## 请求节俭（受每日同模型请求上限约束）

- 回复保持简短，只列结论 / 改动点，不写长篇分析与解释
- 单轮消息内并行批量调用工具，多个独立改动合并到同一轮，避免一文件一次编辑 / 读取的碎片化操作
- 不重复读取已确认过的文件，不做无谓的确认与复述
- 需求明确时直接执行，不反复澄清；只有真正歧义才问，且一次问全

## 通用

- 优先选择编辑而非重写整个文件
- 除非文件被编辑过，否则不要重复阅读已读过的文件
- 输出追求简洁，但推理过程必须详尽
- **类型不要重复定义**：子组件 / hook 参数优先 `Pick` 上层 `Props`（必选性不同用 `Required`，字段不同用 `Override`，样式用 `WithViewStyles`），语义或必选性不同才本地定义，细则见 `.claude/docs/component.md`「类型定义规范」
- **事件回调用 `useStableFn`，要当 hook 依赖或延后执行需旧数据的才用 `useCallback`**，见 `.claude/docs/component.md`「useCallback 与 useStableFn 的选择」
- 代码审查只输出有问题或需要关注的地方，按严重程度排列；除非用户明确要求，不输出「已验证正确 / 等价性通过 / 无问题」类结论，也不复述做了什么改动
- 改完 `src/screens/**`、`src/components/**` 后跑 `yarn lint:structure`（组件目录 hook 组织），有报错先自查再交付
- ref 类型统一用 `@types` 的 `Ref`，不从 `react` 直接引 `MutableRefObject`（ESLint `no-restricted-imports` 已拦截）

## 注释规范（内容口径）

- 文件头保持仓库既有 `@Author/@Date/@Last Modified` 块 + 1~2 行事实性说明；不写动机叙述（「为了…」「否则会…」）、自证式说明、跨模块历史故事
- 不写劝导式措辞（「不可动的红线」「绝不能」「不要放宽」之类）
- 行内注释只保留代码表达不了的非直观约束（类型收窄原因、必须实时读取不可缓存、安全相关口径），一句话说完
- 既有注释保持原样，不顺手扩写；格式细则见 `.claude/docs/code-style.md`「注释规范」
- 文案与注释短句直述，只留事实与约束；不铺垫、不复述需求、不叠解释性长句或括号补语

## 详细规范（按需读取）

> 触发对应业务时读取对应文件，不要一次性全部加载。

| 场景                                       | 文档                                                         |
| ------------------------------------------ | ------------------------------------------------------------ |
| 了解项目结构、技术栈、路径别名、导航、构建 | [.claude/docs/architecture.md](.claude/docs/architecture.md) |
| 涉及 ref 透传、worklets、reanimated、平台差异写法 | [.claude/docs/compatibility.md](.claude/docs/compatibility.md) |
| 新建/修改页面（Screen）                    | [.claude/docs/screen.md](.claude/docs/screen.md)             |
| 查找/定位某个页面                          | [.claude/docs/screens.md](.claude/docs/screens.md)           |
| 新建/修改可复用组件（components/）         | [.claude/docs/component.md](.claude/docs/component.md)       |
| 客户端通用界面视觉、布局与交互             | [.claude/docs/ui-spec.md](.claude/docs/ui-spec.md)           |
| 定义类型 / Props（含子组件、hook 参数）    | [.claude/docs/component.md](.claude/docs/component.md)       |
| 新建/修改 Popover（长按菜单、系统菜单）    | [.claude/docs/popover.md](.claude/docs/popover.md)           |
| 新建/修改 MobX Store；computed 依赖收窄、引用稳定与无关重渲染                       | [.claude/docs/store.md](.claude/docs/store.md)               |
| 新增/调整请求冷却、配额、延迟定时器、页面 init 刷新判断 | [.claude/docs/throttle.md](.claude/docs/throttle.md)         |
| API 请求相关                               | [.claude/docs/api.md](.claude/docs/api.md)                   |
| 测试规范                                   | [.claude/docs/testing.md](.claude/docs/testing.md)           |
| Render Trace 可避免更新诊断与处理          | [.claude/docs/render-trace.md](.claude/docs/render-trace.md) |
| Token 预算规则                             | [.claude/docs/token-budget.md](.claude/docs/token-budget.md) |
| 代码规范与风格                             | [.claude/docs/code-style.md](.claude/docs/code-style.md)     |

## 文档维护

当以下情况发生时，主动更新 `.claude/docs/` 中对应的文档：

- 新增或重构了页面模板/约定 → 更新 `screen.md`
- 新增/删除/重命名了页面 → 更新 `screens.md`
- 新增或重构了可复用组件模式 → 更新 `component.md`
- 新增或调整了客户端通用视觉、布局或交互约定 → 更新 `ui-spec.md`
- Popover 渲染链路或能力变化 → 更新 `popover.md`
- Store 继承链或文件结构变化 → 更新 `store.md`
- 新增/调整节流、冷却、配额或定时器约定 → 更新 `throttle.md`
- API 请求方式或常量位置变化 → 更新 `api.md`
- 双端版本矩阵或兼容红线变化 → 更新 `compatibility.md`
- 新增路径别名、导航结构变化、技术栈升级 → 更新 `architecture.md`
- 发现代码风格约定与文档不符 → 更新 `code-style.md`
- 测试规范变化 → 更新 `testing.md`
- Render Trace 诊断或可避免更新处理方式变化 → 更新 `render-trace.md`

原则：改了什么就更新什么，不要等用户提醒。
