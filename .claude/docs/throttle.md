# 节流与请求控制规范

页面请求冷却、第三方配额、延迟定时器统一走 `@utils/throttle`，页面只保留策略配置与请求时机判断。

## Touchable V2 防连点

同一实例从接受点击起按 `performance.now()` 计算 250ms 间隔，不启动解锁定时器。`delay={false}` 只关闭防连点，滚动保护仍生效。单次触摸移动超过 10dp 后本次点击作废，滑回起点不恢复；Android 轻量底座和无反馈容器通过触摸移动事件完整拦截，`useRN` 回退与其他底座仅按按下与抬手坐标兜底，无法识别移出后滑回起点。

## 条目缩略框与贴贴浮层

`uiStore` 在触发时保存锚点，两种浮层各自用 `TimerBag` 同名覆盖。首次打开延迟 80ms，切换已显示的条目延迟 240ms。关闭时取消对应的待显示任务。关闭贴贴或再次触发贴贴时，旧的菜单测量回调失效。

## 翻页滑动锁

Android 嵌套翻页在 `dragging` / `settling` 期间持有全局滚动锁，`idle` 后延迟 300ms（`SCROLL_UNLOCK_DELAY`）释放；停稳后再次拖动会清除上一轮解锁计时，组件卸载时清理计时并释放锁。

## 图片骨架扫光

图片加载超过 180ms 后显示骨架。首页各列表独立判断滚动速度，达到 1dp/ms 时暂停扫光，最后一次快速滚动后 160ms 恢复。`useSkeletonScroll` 通过 `useTimerBag` 管理恢复计时。

## 引擎能力

- `createCooldown(name, { ttl, persist })`
  - 返回 `cooling(key?)` / `mark(key?, timestamp?)`
  - `ttl` 单位为秒；`ttl <= 0` 时永不冷却
  - `persist: true` 写入 storage 键 `throttle|<name>|<key>`（无 key 时为 `throttle|<name>`），跨启动生效
  - `persist: true` 创建时扫描并清理该策略下已过期的 storage 键，内存已有新值时不清理
  - `cooling()` 过期时自动清理存储键（经 `removeStorage` 走 storage 写队列），不要直接调用底层 `removeItem`
  - 内存值与 storage 值并发时以内存新值优先；清理前若已被 `mark` 更新则按新值判断
- `takeQuota(name, limit)`
  - 进程生命周期内按 `name` 全局共享计数，返回 `false` 表示满额
  - 计数只在放行时增加，请求失败不归还（与原全局计数语义一致）
- `createTimerBag()` / `useTimerBag()`
  - `after` / `every` 共用同一 key 空间，同 key 新定时器会取消旧定时器
  - 提供 `has` / `cancel(key)` / `clear()`
  - 组件内用 `useTimerBag()`，卸载自动 `clear()`；store 内实例由页面 `unmount` 调用 `clear()`
  - 页面 store 会被 `GlobalStores` 缓存复用，`unmount` 只 `clear()`，不要永久 `dispose()`

- Android 页面入场由 `usePageLifecycle` 监听 `transitionEnd`，650ms 兜底计时仅在聚焦时生效，完成或卸载后清理。

## 页面接入方式

以 `src/screens/home/subject` 为参考模板：

1. 新建 `<screen>/throttle.ts`
   - 导出 `THROTTLE` 策略表（`ttl` + `persist`，使用 `M5` / `D1` / `D7` 等常量）
   - 导出 `QUOTA` 配额表
   - 导出 `create<Page>Throttle()` 工厂，内部统一 `createCooldown`，对外只暴露：
     - `cooling(name, key?)`
     - `mark(name, key?, timestamp?)`
     - `takeQuota(name)`
2. 在页面 store 基类 `state.ts` 持有一个实例字段：

   ```ts
   protected throttle = create<Page>Throttle()
   ```

   整个 store 继承链通过 `this.throttle` 访问；不要在 `fetch.ts` / `extend.ts` / `game.ts` 等子类中各自声明冷却字段，也不要为此再增加一层继承类。
3. 在 fetch 方法中使用：

   ```ts
   if (await this.throttle.cooling('rec', this.subjectId)) return false

   // 请求成功或确认无数据的空结果后
   await this.throttle.mark('rec', this.subjectId)
   ```

   配额判断：

   ```ts
   if (!this.throttle.takeQuota('vib')) return false
   ```

4. 一次性并发锁（如 `_thumbsRefreshing`、`_chatRunning`）保留为实例布尔字段，不放入节流句柄。

## 冷却写入时机

- **禁止在请求发出前 `mark`**：请求失败、超时、解析异常都不应进入冷却，保留下次重试自愈机会
- **成功判定以本次请求实际结果为基准**
  - 普通接口：成功响应后 `mark(key)`；若数据层按 `_loaded` 更新（如 `subjectStore.fetchSubject`、`fetchSubjectFromHTML`），记录请求前 `startedAt`，确认状态 `_loaded >= startedAt` 后再 `mark`，避免响应无变化未写入 `_loaded` 时被误节流
  - 404 表示条目确定无数据：可按空结果落盘并 `mark`
  - 非 404 网络错误、超时、JSON 解析异常、配额不足：`return false`，不 `mark`、不覆盖已有状态
- `user.reOauth` 按账号合并并发授权，成功更新令牌后进入 1 分钟内存冷却。
- `tag.rank` 按账号、完整筛选、排序和实际页码合并并发请求。分页与到底加载共用单页结果，数据与持久化冷却均在 10 分钟内才复用。下拉刷新绕过缓存，失败不推进页码。缓存保存前丢弃过期与旧格式键，只保留最近 20 份。
- **快照 / 缓存命中按数据自身时间 `mark`**
  - 例如 `anitabi` / `vib` 的云端快照命中：`mark('vib', key, Number(snapshot._loaded))`，且状态 `_loaded` 保持快照时间；不要用当前时间重新起算，否则旧快照可用窗口会被放大到接近 `2 × ttl`
  - 快照缺字段需要后台补抓时，补抓成功后再用当前时间 `mark`
- **页面 init 刷新**
  - 读回本地状态后再判断是否刷新：持久化的 `_loaded` 仍在 `ttl` 内，且持久化冷却未过期，才跳过整页刷新
  - `init` 冷却需要 `persist: true`
- **条目页刷新与退出**
  - 顶部刷新等待条目 API 和 HTML。第三方任务与 HTML 均结束且本轮已越过半屏时，启动一次扩展队列；滚动事件记录越界，不轮询。
  - 页面退出清理待执行回调和定时器。异步返回与队列出队时校验进入标识和刷新轮次，不能只判断 `focused`。
- **环境一致**
  - 不为 `DEV` 单独放宽冷却或配额；开发与 release 使用同一套策略，避免漏测

## ListView V2 刷新与分页

- 下拉与分页互斥，异步回调需返回请求 Promise。下拉立即执行，4 秒后仅隐藏指示器。上拉立即显示默认 Footer，640ms 后执行分页回调。分页抛错、拒绝或显式返回 `false` 时由默认 Footer 提供立即重试；自定义 Footer 自行处理反馈。
- 普通列表与本地分页默认提前 0.3 屏触发，显式阈值优先。相同页码和条数无进展时不连续自动触发。

## 存储键与测试

- 持久化冷却键统一前缀 `throttle|`，命名采用 `throttle|<scope>.<name>|<key>`，例如 `throttle|subject.rec|123`
- 从旧的 `_loaded` + `optimize()` 迁移后，旧 storage 键不自动清理，接受一次性缓存失效
- 单测位置：
  - 引擎：`src/utils/throttle/__tests__/{cooldown,quota,timer}.test.ts`
  - 底层存储删除与写队列：`src/utils/storage/__tests__/index.test.ts`
- 新增或修改冷却策略时，同步补充对应边界用例：过期判断、失败不写冷却、指定时间戳、空值缓存、过期清理、TimerBag 同 key 互斥

## 开发观测

节流判定观测在 DEV 下由 `src/utils/dev/throttle-trace/` 自行订阅，业务层不埋点：

- 引擎出口：`@utils/throttle` 的 `subscribeThrottle(listener)`，`cooling()` / `mark()` / `takeQuota()` 派发原始判定数据（verdict、reason、ttl、markedAt、remain、expiredAgo、source、used/limit 等），不监听时零开销
- 采集层：`startThrottleTrace()` 在 `src/utils/app/startup.ts` 启动，配置合并在 `renderTrace` 本地配置中：总开关跟随 `renderTrace.enabled`，规则取 `renderTrace.throttle`（缺省 `['*']`，写 scope / 策略名前缀，`false` 关闭）；事件附当前路由快照（`navigationReference().getCurrentRoute()`）与业务调用点栈帧
- 上报：批量 POST `${renderTrace origin}/api/throttle`，带 `DEBUG_HEADERS` / `session` / `device`；umami 服务端 `/api/throttle` 存入并 WS 广播，面板「节流调试」（`#/throttle`）展示放行/拦截原因、页面参数与调用点
- 运行时控制：`__RT.throttle.enable(...rules)` / `__RT.throttle.off()` / `__RT.throttle.config`
