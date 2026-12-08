# 测试规范

## 测试范围选择

- 优先给工具型 / 通用型函数补测试：`src/utils/**`、`@utils`、`stores/*/utils.ts` 等纯函数
- 页面逻辑与 screen 内 store 编排经常变化，不专项铺测试；触碰时抽成纯函数再补

## 运行与耗时

- `yarn test` 是 `jest`（并行）。**不要在日常跑 `--detectOpenHandles`**：它强制单 worker 串行并持续等待句柄，全量会长时间无输出
- 排查句柄泄漏用 `yarn test:open`（已带 `--forceExit`），只对怀疑的目录跑，如 `yarn test:open src/utils/storage`
- 性能基准 `perf.test.ts` / `engine-benchmark.test.ts` 默认不参与 `yarn test`（单个 30s+），用 `yarn test:perf` 单独跑
- 排查执行顺序依赖用 `yarn test:random`（`jest --randomize`），判定标准是 `yarn test:random --seed=3` / `11` / `2024` / `42` 与默认顺序结果一致；不带 `--seed` 时每次随机，问题只在某个种子下复现
- 模块顶层常驻定时器必须在 jest 环境跳过，否则 worker 无法退出：`src/utils/storage/index.ts`（定时落盘）、`src/utils/dev/ds.ts`（rerender 统计）已改用 `isTestEnv()` 守卫（由 `@utils/dev` 导出，实现位于无依赖的 `@utils/dev/env`），新增同类定时器统一用它，不要各写 `typeof jest`

- `it()` / `test()` 描述使用**中文**，格式为简洁的行为描述
- `describe()` 为被测函数/模块名，`it()` 描述预期行为，如 `it('空字符串返回空数组')`
- 测试注释使用中文，保持格式一致
- **主动发掘隐藏问题**，用 `[问题]` 前缀标注，如 `it('[问题] 锁永远不释放时 Promise 永远挂起')`
- **写测试的目的是发掘潜在问题，不是为了通过**。每条用例都要能回答「实现改错成什么样子它才会红」；如果同一实现换一种写法、换一种顺序、去掉一行判断都能全绿，这条用例就是空转，应重写或删除。禁止把「现状」直接抄成期望值来换取绿灯
- **发现问题时测试应该失败**，而不是通过——这样用户看到失败才会去修复代码。写期望的正确行为，而非当前的错误行为
- 常见需验证的问题：
  - 内存泄漏：`setInterval`/`setTimeout` 无清理机制、持续累积的订阅/监听
  - 竞态条件：并发调用共享状态、Promise 乱序完成
  - Promise 永远挂起：缺少 reject/resolve 路径、错误时等待者未通知
  - 异常处理：`async executor` 反模式、空 catch 吞掉错误
  - 边界情况：switch 无 default、空值/undefined 未处理
- **依赖模块级单例状态的用例用 `jest.isolateModules`**：如「懒加载只解密/解码一次」「首次失败后重试」这类用例，若直接依赖「本文件第一个执行」，`-t` 单跑或 `--randomize` 会失效；isolate 块内 require 的 mock 若与外部共用实例，结束时需恢复默认实现
- **`jest.clearAllMocks()` 不清除实现**：`mockRejectedValue` / `mockResolvedValueOnce` 会残留到后续用例，`--randomize` 下才暴露；每条用例在 `beforeEach` 里先 `mockReset()` 再设默认实现
- **模块级一次性开关用 `jest.isolateModulesAsync`**：如「索引构建时只清理一次旧目录」，在 isolate 内 `require` 目标模块与它用到的 mock（同样的 mock 实例），不要复用文件顶层的 import
- **快照只用于「顺序即语义」的表**：如 `src/utils/subject/__tests__/order-tables.test.ts` 的编码表，用 `toMatchSnapshot()` 钉住逐项顺序；新增或变更后本地 `npx jest <path> -u` 更新并提交 `.snap` 文件，`--ci` 下出现新快照或过期快照会直接失败；不带 `--ci` 时删掉的快照文件会被静默重建，不能当作「通过」
- **无时区后缀的日期串按本地时间构造**：`new Date('2026-03-21')` 按 UTC 零点解析，负时区下取到的本地日会早一天；统一用 `new Date(y, m - 1, d)`，用例夹具也按本地日期生成，避免依赖运行机器时区。`YYYY-MM` / `YYYY` 这类不完整日期要单独按缺省 1 号兼容（放送日期常见这两种形态），且该兼容在 UTC / 东八区与旧实现等价，用例只能约束到「不崩、不落兜底」，无法区分是否为本地解析
- **不要在测试文件里局部 mock `@utils/dev`**：jest.setup.js 已按 resolved 路径全局注册完整 mock（含全部导出与 logger 七个方法），相对路径导入同样生效；需要断言日志时直接 `import { logger } from '@utils/dev'` 后对 jest.fn 断言
- **拦截相对导入必须按相对路径注册 mock**：`jest.setup.js` 中带 `virtual: true` 的注册按 specifier 字面量记 mock，生产代码里 `'../fetch'` 这类相对导入拦截不到；测试文件需用从测试目录出发的相对路径注册（如 `jest.mock('../../fetch')`），并让 import 引用同一份注册。`@utils/async` / `@utils/proxy` / `@utils/thirdParty` 已改为按真实解析路径注册（非 virtual），别名与相对导入都能拦截；`@utils` / `@constants` / `@stores` / `@utils/fetch` 仍保留 virtual（现有消费方均走别名导入），若需拦截指向这几个 barrel 的相对导入，在测试文件内按相对路径局部注册
- **`@constants` 虚拟 mock 有 barrel 一致性测试**（`src/constants/__tests__/barrel.test.ts`）：mock 的每个 key 必须存在于真实 barrel，新增 mock 导出前先确认真实 barrel 是否导出该常量
- **真实 store 继承链在 jest 不能直接 import**：`system → user` 链模块加载即挂起。测 store 派生逻辑时按相对路径 `jest.mock('../../system')` 提供纯派生源（virtual mock 按 specifier 字面量注册，拦不到生产代码里的 `'../system'`，相对路径注册才能命中同一解析路径），参考 `src/stores/theme/__tests__/computed.test.ts`
- **`[问题]` 前缀只适用于异步类问题**（挂起 Promise / 泄漏 / 竞态）：同步死循环（如 `while` 去重永不满足）写进用例只会让该测试超时判失败，worker 无法被中断，会挂死整个测试进程；此类缺陷先修实现再补断言，测试文件内以注释记录

# hook 测试规范

hook 测试优先用 RNTL 的 `renderHook`（`@testing-library/react-native`）。RNTL 的 `ensure-peer-deps` 只校验 `react` 与 `react-test-renderer` 版本一致：版本漂移会抛错，`react-test-renderer` 未在 devDependencies 声明会抛 Missing dev dependency（yarn 1 不装 peer）；两者都已在 `package.json` 对齐（19.3.0）。

存量写法：`src/components/touchable/__tests__/hooks.test.ts` 用 `react-test-renderer` 手写最小 harness，保留不改，其约束：

- `jest.requireActual('react-test-renderer')` 引入（该包无 TS 类型，`requireActual` 返回 any 规避）
- 顶部设 `globalThis.IS_REACT_ACT_ENVIRONMENT = true`，否则 act 内状态更新不生效
- `react-test-renderer is deprecated` 告警由 `jest/setup.js` 统一过滤（直接赋值而非 spy，不受 `restoreAllMocks()` 影响），测试文件不再各写一份

两种写法共同约束：

- 所有触发 setState 的调用（含 afterEach 里 `jest.runAllTimers()` 执行到的解锁回调）都要包在 act 内
- 依赖 store 的 hook：在 jest.setup.js 的 `@stores` mock 通过 `global.__mockStoreState__` 可变 cell 暴露字段（如 `uiStore.isScrolling`），测试里直接改 cell 控制分支

# cheerio HTML 解析测试规范

## HTML 解析引擎对照 (engine-battery)

- 生产引擎固定为 `next`（cheerio 1.0 slim，静态 import）；`legacy`（0.20）仅测试对照用，生产代码不引用、不进 bundle
- 双引擎对照方式：命令行 `HTML_ENGINE=legacy npx jest`，battery 测试在模块顶层 `__setEngineForTest(legacyEngine())` 注入（结果收集在模块顶层执行，注入不能放 beforeAll），afterAll 传 `null` 恢复
- `src/utils/thirdParty/html/__tests__/engine-battery.test.ts` 对 24 个真实页面 fixture + 内联边界用例跑生产在用的全部选择器/方法组合，与 `battery-baseline/<engine>.json` 逐字节对照；`REGEN_FIXTURES=1` 重新生成基线
- 修改引擎适配层或 `src/utils/thirdParty/html/` 解析逻辑后，必须跑 battery 并确认两引擎基线零 diff；新引擎行为确需变化时先改适配层归一（如实体大小写归一在 `engines/slim.ts`），归一不了才 REGEN 基线并记录理由
- 注意：文档级 `$`（`cheerio(html)` 的返回值）没有 `.find` 等实例方法，`cFind($, ...)` 会走 catch 返回 `$el` 本身，`.length` 是函数 arity——测试中 cFind/cList 必须作用于元素实例（与生产一致）

以下模式来自 `src/stores/user/__tests__/common.test.ts`，按需参考，自行判断是否适用。

## 结构

```
describe('运行时结构符合类型定义', () => {   // 放在最前
  it('函数名 返回 TypeName', () => {          // 用 expect.any() 验证每项字段类型
    ...
  })
})

describe('函数名', () => {                    // 具体的值验证
  it('总数验证', ...)                         // toHaveLength(n)
  it('首项关键字段', ...)                      // toMatchObject({ ... })
  it('边界情况', ...)                          // Re: 前缀、空值、特殊字符
  it('异常/边缘值', ...)                       // userId 为 0、HTML 实体编码
})
```

## 常见做法

1. **类型校验优先**：第一个 describe 用 `expect.any(String)` / `expect.any(Boolean)` 验证每项结果是否匹配 TS 类型定义，数据类型不符时第一时间暴露
2. **HTML 存外部文件**：真实页面 HTML 放在 `__tests__/html/` 下，通过 `fs.readFileSync` 加载，该目录建议加入 `.gitignore`
3. **使用 cHelper 方法测试**：测 cheerio 解析函数推荐用项目封装的 `cParse` / `cMap` / `cFind` / `cText` / `cData` / `cHtml` / `cHasClass`，而非直接用 cheerio，保证与生产代码行为一致
4. **`toMatchObject` 部分匹配**：用 `toMatchObject` 只检查关心的字段，避免因`cHtml`对中文做 HTML 实体编码（如`测试`→`&#x6D4B;&#x8BD5;`）导致全量匹配失败
5. **内容含中文用 `toContain`**：`cHtml` 返回 HTML 实体编码后的字符串，精确匹配可考虑使用 `toContain` 配合部分内容
6. **每类边缘场景一个 it**：Re: 前缀拆分、`/` 分隔符、`icon.jpg` 默认头像、`&amp;` HTML 实体等各自独立成 it
7. **`[类型定义问题]` 标注类型与实际不符**：如果函数运行时返回值结构与 TS 类型定义不一致（如 label 项缺少 `name`/`avatar`/`userId` 但类型标记为 required），可在注释中用 `[类型定义问题]` 标注
8. **`@utils` 在 jest 中被 jest.setup.js 虚拟 mock**：mock 只覆盖部分导出，若解析函数用到 `@utils` 中 mock 未提供的工具，需先在 jest.setup.js 补充对应实现（与真实实现保持一致），否则运行时会是 undefined
9. **`cText` / `cEach` / `cPagination` 等解析工具直接复用真实实现**：为避免 mock 与生产代码分叉，jest.setup.js 的 `@utils` mock 通过 `require(__dirname + '/src/utils/thirdParty/html/parse')` 直接复用 `parse.ts` 中抽离的解析函数，不要重复实现

# src/styles 测试规范

参考 `src/styles/__tests__/`。**不要断言字面量**（改源码就要同步改测试，纯噪音），只测不变量/派生关系：亮暗配色成对、Raw 能从源色解析、工具类引用统一 token（`mt.sm.marginTop === sm`）、几何自洽（`wind === floor((width - contentWidth)/2)`）、`tabsHeaderHeight === headerHeight + tabsHeight`、`lineHeight === floor(fontSize * lineHeightRatio)`、默认导出 `_` 覆盖全部命名导出。

注意点：

- **layout/utils 需 mock 环境**：顶部 `jest.mock('@constants/device')` 补全 `PAD`/`RATIO`/`STORYBOOK_*` 等（全局 mock 只有 `WEB`），`expo-constants` 须带 `__esModule: true`；测 `IOS` 分支再 mock `@constants/constants`
- **jest 不支持 `expect(a, msg)` 双参**，用 `expect(cond).toBe(true)`
- **`@styles`（无子路径）不在 moduleNameMapper**，`index.test.ts` 用相对路径 `../index`
