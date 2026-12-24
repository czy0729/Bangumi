# 小圣杯 UI 规范

适用于 [`src/screens/tinygrail/`](../../src/screens/tinygrail/)。信息组织参考 [资产重组单页布局](../../src/screens/tinygrail/sacrifice/component/feature/index.tsx)，装饰状态参考 [宝石滑条](../../src/screens/tinygrail/ui/slider/index.tsx)。

**先认出收藏角色，再看懂状态，最后决定操作。** 行情、费用、风险优先于装饰；纯视觉改造不改业务名称、金额精度、权限、确认和结算规则。

## 1. 视觉方向

深蓝底、柔和点色、扁平控件；白天浅灰衬白卡，夜间深蓝分层。状态优先用菱形、四角星和留白表达，同一标记不叠多层装饰；切面给可拖动滑块，渐变给总览上半部、经营标题和契约按钮，只读数据用纯色。

- **收藏身份**：立绘主位，渐变外框与精炼铭牌贴边，持仓紧邻名称；不把封面缩成小头像。
- **资源与调整**：细条 + 实际数字表示存量；滑条用切面把手、菱形刻度和按压光晕，不加多余发光纹理。
- **稀有度与位置**：外框按等级换金属色，虹彩和星芒只给高精炼；当前位置用标题徽记、局部渐变或选中标记，不整卡渐变。
- **取舍**：去掉装饰若不损失身份、状态或操作提示就去掉；主卡可留一处低透明星轨，列表优先可比较数字；不把「买入」「确认」等改成世界观台词。

## 2. 页面结构

| 任务 | 阅读顺序 | 参考 |
| --- | --- | --- |
| 账户 / 玩法入口 | 封面与资产 → 持仓和委托 → 双列玩法卡 → 工具与领取 | [首页](../../src/screens/tinygrail/index/index.tsx) |
| 经营角色 | 立绘和持仓 → 行情 → 可展开经营操作 → 圣殿与持有人 | [资产重组](../../src/screens/tinygrail/sacrifice/component/feature/index.tsx) |
| 浏览收藏 | 排序去重 → 等比例封面 → 持有人和资产 → 排序指标 | [固定资产网格](../../src/screens/tinygrail/sacrifice/component/temples/list/index.tsx) |
| 行情 / 排行 / 委托 / 记录 | 分类筛选 → 连续列表；左身份、中弹性名称、右对齐关键值 | [榜单](../../src/screens/tinygrail/overview/component/list/index.tsx) · [角色行](../../src/screens/tinygrail/_/item/detail/index.tsx) |
| 买卖 / 竞拍 / 注资 | 方向与可用量 → 价格数量 → 预估合计与提交 → 历史 | [交易表单](../../src/screens/tinygrail/deal/component/form/index.tsx) · [注资](../../src/screens/tinygrail/ico-deal/component/slider/index.tsx) |
| 精炼 / 对战等流程 | 对象与状态 → 方案 → 收益风险 → 确认 → 结果 | [精炼](../../src/screens/tinygrail/sacrifice/component/refine-modal/index.tsx) · [对战大厅](../../src/screens/tinygrail/duel/component/lobby/index.tsx) |
| 图表 | 周期与深度优先，买卖入口固定，保留图表手势 | [行情图](../../src/screens/tinygrail/trade/index.tsx) |

### 个人首页

- **封面即身份与资产**：渐变铺满两侧和状态栏后，内容居中限宽；[头像](../../src/screens/tinygrail/index/component/auth/index.tsx)定圣印圆心，昵称、会员、排名在环纹下缘；返回、主题、搜索、三横菜单、日志分列两侧，底栏常驻时隐藏返回；整组随内容滚动，不设固定 Header。
- **数字优先**：[总资产与可用余额](../../src/screens/tinygrail/index/component/assets/index.tsx)双列，变化额跟随金额，点金额切换缩略 / 完整；差额取上次保存快照，不标「今日盈亏」。股息计算居中一行，人物搜索在右上菜单左侧；持仓与委托共用跨封面下沿的纯色卡，点击区留在父容器内。
- **大卡入口**：[8 玩法 + 资金日志 + 我的道具](../../src/screens/tinygrail/index/component/menus/index.tsx)两列，整卡高 `50`（小屏 `44`），左侧粗体标题 + 右侧低透明主题蓝图标，整卡可点、不单项配色；卡间只留空隙；指南并入页脚；签到、分红、福利收右上更多菜单，保留原权限与确认，状态不可靠不提示「可领取」。
- **安全区与回弹**：头像中心到最高星尖为准，头像容器上距 `106 − 76 / 2 = 68`、内容顶部 `4`，星尖落状态栏下 `4`，不依赖顶部安全区高度；iOS 渐变固定透明滚动层后，头像 / 圣印 / 资产随回弹，列表铺整宽纯色底向下延伸，装饰层不接触摸。

### 资产重组

顺序按 [SECTIONS](../../src/screens/tinygrail/sacrifice/ds.ts)：总览 → 献祭 → 通天塔 → 精炼 → 道具 → 竞拍 → 固定资产 → 董事会。五项经营操作留在本页，不默认跳全屏。

- **主卡两层**：上部立绘（高 `150`）、角色名（一行）、星级、持仓、圣殿状态；下部纯色横排现价、发行价、市值、流通量、升级进度；持仓标签贴近数值。
- **总览环纹**：按 `myTemple.level` 叠加：无等级只画外环；`1` 级加内环和菱形核心；`2` 级加星芒、虚线刻度、交叠方框；`3` 级起沿主环每 45° 交替四座大圆阵与四座小圆阵，圆心在主环线上，无外圈，各级圆心 / 半径 / 透明度一致。已确认 `0` 级且累计献祭 ≥ `500`、剩余固定资产 < `250` 时，按 `500 / 2,500 / 12,500` 股推算轮廓并留断口。
- **状态宝石**：`TinygrailStatus` 开 `gems` 时，买单向下切角宝石、卖单向上切角宝石，颜色随买卖偏好；竞拍橙色六边形宝石；`8 × 8`、间距 `4`，仅显示进行中，整组点击开撤单菜单；名册、委托、资产重组标题、圣殿卡底部开启，其余默认圆点。角色名自适应字号，过长单行省略并保留箭头；跳转与撤单独立点击。
- **折叠卡**：板块共用折叠标题（名称 + 静态摘要或关键指标 + 箭头，无左侧图标）；摘要不可单独点击；点标题收起 / 展开，展开后不套底色、圆角或边框卡片。
- **数量滑条**：献祭、出售、通天塔、竞拍独占一行；说明行紧接触控区，左右统一 `SLIDER_CAPTION`（`12/18`），右侧 `SliderValue` 与滑条共用 `canSlide`（可拖金色、禁用正文色）；仅献祭 / 出售持股数可点击填满，`44` 触控区向下延伸；仅超额提示「持股不足」。
- **摘要去重**：展开后持股数、等级、可拍库存分别由滑条下方、圣殿卡、快捷填入项展示；仅余额不足以拍全库存时列「余额可拍」；固定资产 / 董事会空列表只在内容区显示加载或空态；股息试算基准等级不代表实际持有等级。
- **二级展开与锚点**：效率测试、按排名档位填入、道具效果、上周竞拍公示才收进 [Details](../../src/screens/tinygrail/ui/details/index.tsx)；余额、数量、总额、损耗、失败后果、提交入口必须操作时可见。点锚点打开收起卡，展开后按实际布局重定位，手动滚动取消待跳转，末屏不能贴顶也能选中（[useAnchors](../../src/screens/tinygrail/sacrifice/component/feature/hooks.ts)）。同页定位用 `GrailSectionNav`，需隔离草稿 / 风险确认 / 返回路径才用 `GrailNavigation`。

## 3. 主题与布局

颜色、间距、圆角、描边等设计常量统一取 [theme.ts](../../src/screens/tinygrail/ui/theme.ts)（`PAGE_BG`、`COLOR_*`、`SPACE`、`RADIUS`、`CONTROL`、`ICON`、`FRAME`、`FRAME_RADIUS`、`HERO_GRADIENT`、`ENAMEL_GRADIENT`、`SEAL_COLOR`、`BADGE`、`HEADER_ICON` 等），禁止业务 `styles.ts` 手写色值或魔法数字。以下为资产重组页基准，其他页面复用层级与语义。

- **日夜分层**：页面底 `PAGE_BG` `#e9edf3` / `#0e1924`；卡片 `COLOR_CARD` `#ffffff` / `#162234`；表单浅底 `COLOR_WASH`、输入框 `COLOR_FIELD` 夜间更深；分割线 `COLOR_LINE`。正文 `_.colorTinygrailPlain` `#272b30` / `rgba(255,255,255,0.8)`；辅助 `COLOR_SECONDARY`；导航 `COLOR_TAB` `#c45178` / `#f5a9bf`；强调 / 升级 `COLOR_ACCENT` `#915200` / `#ffce80`。
- **总览渐变**：精炼 < 25 `#dde7fd → #fafbff → #fdf1d9` / `#202e47 → #19263b → #383443`；≥ 25 时白 `RAINBOW` 叠卡底 60%，夜深色虹彩。总览用私有 `heroGradient()` 保留右下暖紫灰，不套共享 `HERO_GRADIENT` 蓝尾，且止于行情区；深底主卡用 `onHero` / `onHeroMuted` / `onHeroGold`。
- **语义色**：`COLOR_SELECTED` 批量选择行；`COLOR_UPGRADE` 升级条；`COLOR_BADGE` 徽标前景 / 底色对；`COLOR_FUND_BAR` 资金条色块（`#f6be4a` 深浅同色，不作文本色）；`COLOR_CHECK` 勾选；契约按钮用 `ENAMEL_GRADIENT` 与 `SEAL_COLOR`。
- **页面背景**：`PAGE_BG`（或 `pageBgColor()`，统一 `_.select(...PAGE_BG)`）是灰衬底，`COLOR_CARD`（`_.select(...COLOR_CARD)`）是内容面。自带外框 / 独立块的网格（如最新圣殿）用灰底不套白卡；无外框的连续行 / 共享名册（如 `GrailRow`）白面直铺；多层卡片（资产重组）灰底 + `cardStyle()` 白卡。`HeaderV2.backgroundStyle` 必须与滚动容器同 token 同值，滚动到底与回弹不露异色。
- **导航与标题**：导航与表单不共用选中色。`GrailSectionNav` / `GrailNavigation` 选中项复用冲星 `9 × 9` 切面四角星，固定与滑动指示共用 `OrbitMark`，不加横轨 / 圆孔 / 外环；导航标记与 `GrailTabs` 下划线用 `COLOR_TAB`，分段选项、筛选边框、升级进度用 `COLOR_ACCENT`。经营标题统一主题蓝 `_.colorTinygrailPrimary` 渐隐，仅名称、摘要、箭头。板块色（`COLOR_SECTION` 深浅同色）：献祭琥珀金 `#f6be4a`，通天塔星辰蓝 `#5b9ef8`，精炼水晶紫 `#a985f5`，道具翡翠绿 `#34c3a5`，竞拍珊瑚红 `#f28d80`；菱形进度条金色 `COLOR_FUND_BAR` 统一 `#f6be4a`。
- **交易方向**：夜间薄荷绿 `#7fccb7`（底 `#1d373d`）、玫瑰红 `#ce6175`（底 `#272539`）；**红绿不写死买卖**，由 [主题计算属性](../../src/stores/theme/computed.ts)随偏好成对切换前景与深度底，网页配色独立映射。交易按钮用 `bid` / `ask` 或 `_.colorBid` / `_.colorAsk`，实心按钮文字用 `_.colorTinygrailTradeInk`；涨跌幅复用 [quoteStyles()](../../src/screens/tinygrail/ui/quote.ts)，保留正负号。首页买卖单仅计数徽标用方向色，零单显示 `0`，拍卖只统计进行中；圣殿进度条按日夜成对取色（正常薄荷绿、预警柔金、危险珊瑚红、超额浅蓝），切涨跌色不反转资产健康 / 风险提示。
- **布局基线**：内容列居中最大宽 `600`，屏宽 < `360` 时 `inset = 10`，否则 `12`；外层负责屏幕到卡片距离，标题 / 正文各自内缩一次，网格 / 表单 / 列表不再叠 `_.wind` 或 `ui.column`。卡片圆角 `18`；屏高 < `720` 时卡间距 `6`、操作标题最小高 `46`，否则 `9` / `50`。字号：角色名 `20/25`，经营标题 `16/22`，字段 `13/18`，摘要 `12/18`，辅助 `11–12`；每区块只放大一组关键数字，金额数量用 `tabular-nums` 同列右对齐。输入框高 `46`、圆角 `12`、字号 `16`，标签单位在框外；窄屏优先收起重复说明、换行次要字段，不截断金额、负号、单位或确认文案。

## 4. 常见组件

`Grail*`、`Temple*` 从 `@tinygrail/ui` 引入，各目录独立维护 `index.tsx` / `styles.ts` / `types.ts`；`Progress`、`ItemTemple` 仍在 `_/`，旧入口仅转发。**可拖动数量用 `GrailSlider`，只读圣殿资产用 `Progress`**；两者均纯色轨道，仅滑条带把手和刻度。细节以源码为准。

- **头像**：[GrailAvatar](../../src/screens/tinygrail/ui/avatar/index.tsx) 传原始 `icon` / `name` / `size`（默认 `40`），`#253650` 底 + `1px` `COLOR_LINE` 描边；圆形由设置控制，非圆形圆角 `RADIUS.sm`，收藏态 `2px` 金边。需跳转 `Mono` 或收藏态用 [Icon](../../src/screens/tinygrail/ui/icon/index.tsx)；不用 `@components` 的 `Avatar` 展示角色。用户头像仍用 `@tinygrail/_/avatar`，圆形取小圣杯 `tinygrailAvatarRound`；`UserStatus` 只按小圣杯 `last`（`LastActive` / `LastActiveDate`）展示活跃徽标，`colors` 覆盖 `COLOR_USER_STATUS`，不回落客户端 `userStore.onlines`。
- **排名与等级**：[Rank](../../src/screens/tinygrail/ui/rank/index.tsx) 前三名金银铜八角宝石，第 4 名起或字号过小 / 传 `style` 时显示 `9/13` 文字标签；名次统一放首行名称左侧（榜单传 `index + 1`，无 `index` 用 `rank`），不贴头像角标。[Level](../../src/screens/tinygrail/ui/level/index.tsx) 正常 `lv{value}` 整体取 `_.colorAsk`，`0` 级显示 `ST` / `ST{st}`，由 `GrailBadge tone='danger'` 渲染，尺寸默认取 `BADGE`（`9/13`）并与 `lv` 共用参数，配色复用 `quoteStyles().danger`。
- **徽标**：[GrailBadge](../../src/screens/tinygrail/ui/badge/index.tsx) 统一徽标，尺寸 `BADGE`，前景 / 底色成对取 `COLOR_BADGE`：`gold` 仅金额，`blue` 本人注资或人数差 1–2 的临界提醒，`neutral` 人数与一般缺口，`share` / `asset` 持股绿 / 固定资产雾蓝；排序高亮内描边由 `CharacterRow` 外层叠加。
- **行骨架与勾选**：[GrailRow](../../src/screens/tinygrail/ui/row/index.tsx) 用于 `48` 头像两行列表（名册、委托、ICO 榜单 / 持仓）：左头像槽（收藏书签 `hideFavoriteBorder`、右下 [GrailCheck](../../src/screens/tinygrail/ui/check/index.tsx)、点击跳 Mono），右两行最小高 `24` + 可选 `details`，不对正文做 `translateY` 补偿。批量勾选统一 `GrailCheck`（`20 × 20` 圆环，选中底 `_.colorTinygrailPrimary`、勾 `COLOR_CHECK`、未选描边 `COLOR_SECONDARY`），选中行底 `COLOR_SELECTED`，不用 `COLOR_TAB` 或绿色图标。
- **标签与排序栏**：[GrailChip](../../src/screens/tinygrail/ui/chip/index.tsx) 用于筛选 / 排序下拉、开关、跳转：高 `32`、圆角 `8`、`COLOR_LINE` 描边，标题 `13`、数量 `11`、图标次级色；仅开关激活态用 `COLOR_ACCENT`，工具栏底 `COLOR_WASH`、资产重组底 `COLOR_FIELD`。[GrailToolBar](../../src/screens/tinygrail/ui/tool-bar/index.tsx) 用于「我的持仓 / 我的委托」`variant='accent'`：等级筛选固定左侧（`0` 级显示 `ST`、选中值 `'0'`），细竖线分隔横滑排序区；仅当前排序项用带方向图标的 `GrailChip`，两侧溢出渐隐，保留降序 / 升序 / 取消循环与长按取消。
- **滑条**：[GrailSlider](../../src/screens/tinygrail/ui/slider/index.tsx) 传 `label` / `value` / `max` / `color` / `onChange`，默认 `min = 0`、`step = 1`；通天塔 / 献祭 / 竞拍用板块色，交易用买卖色，ICO 注资起点 `5000`、步长 `1000`。原生 `Slider` 负责交互与无障碍；轨道和填充高 `4`、四等分菱形刻度不吸附、切面把手 + 按压光晕，触控区 `44`，装饰层 `pointerEvents='none'`；拖动实时更新合计，`max` 非有限或 ≤ `min` 时禁用，视觉钳制不替代提交校验。
- **输入框**：小圣杯统一用 [GrailInput](../../src/screens/tinygrail/ui/input/index.tsx)（内部封装 `@components` `Input` 并 `forwardRef`）：`variant='field'`（默认）高 `CONTROL.field`、`RADIUS.md`、`COLOR_WASH` 底、16px 等宽数字；`variant='search'` 为紧凑搜索样式（高 `CONTROL.chip`、`RADIUS.sm`、`COLOR_FIELD` 底 `COLOR_LINE` 描边、13px、默认带 `md-search` 图标且非空显示清空按钮），当前无调用方；支持 `icon` / `clearable` / `inputStyle`。财富榜无搜索框，献祭/星之力数量、竞拍步进与竞拍数量复用默认 `field`。
- **财富构成条**：财富类多段构成用 [GrailWealthBar](../../src/screens/tinygrail/ui/wealth-bar/index.tsx)（传 `parts`（`key` / `value` / `color`）、可选 `total`、`max`、`size`）；不做胶囊圆角分段，采用与 `Progress` 一致的 `ui/mark` `BAR` 45° 双尖菱形切角与 `FACET` 玻璃切面，轨道 `COLOR_LINE`（`sm` 高 `6`、`lg` 高 `8`），多段颜色直接在条形体内平铺，首尾尖端吃首末段颜色；非零进度整体最小宽恒为条高 `height`（至少保留一个菱形长度，极小值呈完整双尖菱形块），测得轨道宽度足够时每个非零分段再保底 `height` 一个菱形宽不溢出，轨道与填充各自单 SVG 绘制 + 轮廓裁剪消除拼接缝；颜色由业务取 `theme.ts` 既有语义 token（含财富构成复用的 `COLOR_SECTION`），不在组件内另设专属色板。
- **资产进度**：[Progress](../../src/screens/tinygrail/_/progress/index.tsx) 传真实 `assets` / `sacrifices` / `refine`，不先算百分比。`md` 高 `5`、`sm` 高 `4`、`xs` 高 `3`，数字保持中性正文色（深底用 `heroStyles().value`），不随状态 / 涨跌色。45° 尖角 + 浅切面，`md` / `sm` 仅冲星显示四角星、`xs` 省略，右侧无图标；灰槽玻璃裂纹随预警 / 余量不足 / 危险延伸并分叉。颜色：非活跃蓝灰、超额或精炼补偿浅蓝、正常薄荷绿、预警柔金、危险珊瑚红，零资产短色段仅作可见。升级条高 `4` 柔金（含 `4 × 4`、间距 `8` 的菱形）并显示「升级还需 N 股」；董事会占比条高 `3` 薄荷绿；两者不复用圣殿判定。
- **圣殿封面**：所有圣殿封面（主卡、收藏网格、精炼卡与弹窗头部、`ItemTemple`）统一用 [TempleCover](../../src/screens/tinygrail/ui/temple-cover/index.tsx)，不手写封面 `<Image>` 或尺寸补偿。内聚 `framed`、`level` / `refine` 铭牌外框、缺图 `fallback`、`imageViewer` / `onPress`、`children`；缺图仍保留 `framed` 外框，`fallback` 与 `children` 留在内层裁剪区；未加载 / 缺图托底色（含 `TempleFrame` 内层底）统一取 `COLOR_TEMPLE_PLACEHOLDER`，深色骨架用 `TEMPLE_COVER_SHIMMER_DARK` 低对比同色系扫光（`shimmerColors` 覆盖，不改全局骨架色），白天沿用 `type='tinygrail'` 默认骨架。从自身 `onLoad` 读宽高比并缓存，仅当按宽铺满后高出可视框 `12%` 以上（约 `2:3` 或更瘦长）时顶部对齐、底部由外框 `overflow: 'hidden'` 裁切；封面 `<Image>` 设 `skeleton={false}`，在其**下方**放第 0 帧常驻的 `<Skeleton>` 托底，`onLoad` 后等原生淡入完成（约 420ms）再移除底层骨架、`onError` 立即移除：禁止只用 `<Image>` 内置骨架（其 120ms 延迟显示窗口会在每次新挂载时先露出白色 box 底色造成必现闪烁），不加预加载探针或对图片做透明度包装；长按大图用 `tinygrailOSS(cover, 480)`。外框由 [TempleFrame](../../src/screens/tinygrail/ui/temple-frame/index.tsx) 绘制，宽 `2.5`、内圆角 `13.5`、图片宽高各减 `FRAME * 2`；精炼 ≥ `25` 用 `RAINBOW` + 星芒，其余 `frameGradient`；无左上角饰，非零精炼右上 `+N` 铭牌（仅数字、不挡点击），配色见 [METALS](../../src/screens/tinygrail/ui/temple-frame/ds.ts)。标准条目用 `ItemTemple`，非标准或带叠层用 `TempleCover`；旧 `_/item-temple/cover` 与 `frame` 仅转发。
- **收藏卡片与网格**：[TempleCard](../../src/screens/tinygrail/ui/temple-card/index.tsx) 内聚 `3:4` 封面、底部暗渐变 + `20` 用户头像 + 单行昵称、`Progress size='sm'`、可选 `title` / `extra`，资产重组收藏网格与精炼天梯共用。「精炼天梯」（原最新圣殿，路由仍为 `TinygrailTemples`）含「精炼排行」与「最新圣殿」两个 tab，共用同一 `TempleCard` 网格与 `numColumns={3}`、不套 `InView`：「精炼排行」接口单页 100 条用 `PaginationList limit={24}`（24 整除 3 列 = 每次 8 整行）本地分批放出，不传网络 `onFooterRefresh`，且源数据非空时 `ListEmptyComponent` 传 `undefined` 以规避首帧本地切片为空闪空态；「最新圣殿」为网络分页接口，用 `ListView` 直连 `ListEmpty`（`data={$.templeLast}`）与网络上下拉；页头与 Tab 栏用默认白色容器色，页面与网格底用 `PAGE_BG` 灰底 token，首行网格顶部间距 `grid.paddingTop` 统一用 `SPACE.page`（`16`，与 Tab 底线保持间距，与 ICO 榜单卡片网格一致）；封面看大图、持有人昵称或头像看持有人，`title` 角色名点击跳 `TinygrailSacrifice`。星光碎片入口走 `Progress.action`（数字行右侧，左右 `ICON.xs`），图标 `colorTinygrailIcon`，热区 `SPACE.page`。折叠预览最多九座，保留排序 / 去重 / 补位 / 展开全部 / 恢复；董事会默认前 `3` 人、每次 +`10`、收起重置，奖池与排序同行（左奖池右排序），展开入口统一 `Details` 样式并置于卡片内边距内。
- **星级与页头**：[Stars](../../src/screens/tinygrail/ui/stars/index.tsx) 单行 SVG 按皇冠 `125`、太阳 `25`、月亮 `5`、星星 `1` 组合，传原始 `value`，默认 `11`、主卡 `14`，图标尺寸固定不随数量缩放（不设最大宽压缩），不嵌 `Text`，读屏保留总星数。页头逐步接入 [GrailHeaderIcon](../../src/screens/tinygrail/ui/header-icon/index.tsx)：常量在 `HEADER_ICON`，按视觉重量补偿尺寸，不在业务手写 `size`；按钮高 `44`、单侧内边距 `8`、相邻净距 `16`，最右传 `last` 补齐 `HeaderV2` 的 `6`；右上最多 2 个纯图标，≥ 3 动作留 1 主图标其余收「更多」`Popover`，带文字复合入口超 `32` 按超 1 位计；`HeaderV2` 不传 `headerTitleAlign` 保持居中（带 `headerTitlePrepend` 头像除外），标题下接 `GrailTabs variant='section'` 时顶部留 `SPACE.block`（`12`）。

### 页面列表

- **导航与提交**：同页 `GrailSectionNav`，独立子视图 `GrailNavigation`，分页分类 `GrailTabs`（`tabs-v2` 仅转发），局部互斥 `segmented-control`；排序去重用 `GrailSort`，不混用箭头语义。`GrailSubmit` 无方向保留契约印章与暖金渐变，传 `direction` 用 `bid` / `ask`；键盘与点击共用鉴权、确认、防重复。
- **持仓 · 人物**：[名册](../../src/screens/tinygrail/chara-assets/component/character/index.tsx) 用 `48` 头像两行不画线：首行排名、名称、等级、冠数，右现价与最右菜单；次行按需前置排序指标，再持股、固定资产、股息（纯文本无徽标底，基本与实际不同则双值间用圆角短竖条分隔）、星级，右侧依次放涨跌幅徽标（有变动时显示，独立容器右对齐、纯展示不可点）与交易宝石（最右，对齐菜单）。次行徽标与股息共用 `9/13`，当前排序值收起态必须显示；股息基本 / 实际值为 `0` 时显示「—」，其余真实零值保留、缺失「—」；排序只加 `1` 点同色系内描边（前三名宝石不加）；左右 `16`、头像 `12`（窄屏 `12/8`）、上下 `8`、组内 `4`。总览（`merge`）与人物共用 `Character` / `CharacterRow`，不回退 `TinygrailItem`；总览工具栏含完整排序项，未原位强调的指标次行前置。
- **持仓 · ICO**：[ICO 持仓](../../src/screens/tinygrail/chara-assets/component/item-edit/index.tsx) 用 `GrailRow`：首行 `Rank`、蓝色注资徽标（`注资 ₵金额`）、名称、等级、冠数、倒计时；次行左侧独立徽标（已筹 `gold`、资金缺口 `neutral` 仅缺资金、人数及缺口 `neutral`，差 1–2 改 `blue`），右侧 `PROGRESS_WIDTH` 内 4px 暖金条 + `LvX·百分比` 同高对齐；放不下整颗换行隐藏，不裁切、不横滚；点击进详情。
- **委托**：[委托条目](../../src/screens/tinygrail/bid/component/item/index.tsx) 沿用名册结构：首行排名、名称、等级与菜单（右 `₵` 现价，拍卖为竞拍价，可取消时附按钮）；次行排序指标、委托数量（买卖方向色与深度底，拍卖为竞拍数）、股息、星级，右交易宝石 + 涨跌幅 / 拍卖状态；拍卖取消保留周六手续费确认。
- **ICO 榜单**：[ICO 榜单](../../src/screens/tinygrail/ico/index.tsx) 用 `GrailTabs` 四等宽标签，右上两个 `GrailHeaderIcon`（我的持仓 ICO + 列表 / 卡片切换，无计数徽标）；列表与卡片共享 [ico-row](../../src/screens/tinygrail/ui/ico-row/index.tsx)，列表 `Rank` 显示 `index + 1`，其余同 ICO 持仓。进度条统一 4px 尖角纯色：资金 `COLOR_FUND_BAR`、人数 `_.colorTinygrailPrimary`，不随涨跌 / 等级变色、不叠白字。卡片每列约 `360` 起，手机单列：头部 `RowAvatar` + 两行（倒计时与蓝色注资徽标右缘对齐），下方三指标浅底区 +「升至 LvN」目标区（左目标右差额固定列 `GOAL_COLUMN`，中间两条等长弹性细条，间距 `SPACE.inline`）；倒计时按秒更新，缺失「—」。
- **首行顶部间距**：Tab 栏直接接**卡片网格**（中间无 `GrailToolBar`）时，网格容器 `paddingTop` 统一取 `SPACE.page`（`16`，如精炼天梯、ICO 榜单卡片模式）；若 Tab 与列表间已有 `GrailToolBar` 工具栏隔开，列表不再额外叠 `paddingTop` 制造断层，行列表沿用名册行内上下 `SPACE.row`（`8`）规范。
- **番市首富（财富榜）**：[rich](../../src/screens/tinygrail/rich/index.tsx) 用 `GrailTabs variant='section' sectionMode='equal'`（`style={headerStyle}`），页头与页签白面 `colorTinygrailContainer`，`PAGE_BG` 灰衬底上接个人主卡 + 列表头工具栏 + 白面连续行（限宽 `600` 居中，`listContent` 用 `PAGE_BG`）；数据源 `chara/wealth` 的 `assets` / `dividend`（昵称映射时经 `HTMLDecode`），`TABS` 按 `assets` / `dividend` / `liquid` key 分支（`liquid` 按 `balance + frozen` 排序）。列表为单页本地分批 [PaginationList](../../src/screens/_/base/pagination-list/index.tsx)（`data` 传数组、`limit = listLimit`（初值 `RICH_LIST_LIMIT` `25`，「我的排名」定位时单调调大到覆盖目标 index 不缩回，并经 `onPage` 切片确认目标 userId 已放出后再 `scrollToIndex` 防越界）、`forwardRef` 链 ListView、`resetKey` 默认不重建；源数组非空时 `ListEmptyComponent` 传 `undefined` 防首帧切片为空闪空态，不传网络 `onFooterRefresh`）。列表头为稳定 `ListHeader`：① 个人主卡参考资产重组「主卡两层」（`cardStyle()` 外层 + 上层 `heroGradient()` 身份区：左本人 `TinygrailAvatar`（`ROW_AVATAR_SIZE`）+ 昵称与指标副标题，右 `计算明细` 纯文字箭头链接，下主金额与 `第 N 名`/`Movement`（不显示「资产排名」「股息排名」文字标签）；下层 `COLOR_CARD` 纯色区放 `GrailWealthBar` 菱形构成条 + 等宽「四角星标记（`GrailOrbitMark`）+名称 / `₵缩略值`」构成列）；② 工具栏 `16/22` 标题 + `GrailBadge`「TOP 100」+ `GrailChip`「规则」，无搜索框与快照说明；定位我的排名改为页头右上角 `md-radio-button-on` 图标（图表图标左侧，参考每日放送定位图标，`HEADER_ICON` 补偿 `16`），由 `locatePending` 一次性标记触发当前页签列表滚动（未加载时保留到数据就绪后消费一次），可重复点击重新定位；全部条目放出后以居中 `更新于 YYYY-MM-DD HH:mm` 自定义 `ListFooterComponent` 替换默认小人 footer。头像统一 `TinygrailAvatar`（圆形取小圣杯 `tinygrailAvatarRound`；未传 `last` 不显示活跃徽标，不回落客户端 `userStore.onlines`）。行用 `48` 头像双行名册节奏：首行 `Rank` + 昵称 + 本人 `我`（`COLOR_TAB` 粉纯文字）+ `Movement`（仅资产榜显示，按昨日资产排名计算；其余 tab 用 `资产 #N` 补充，右 `₵主数值`）；次行左 `GrailWealthBar`（`total`/`max` 同口径），右固定宽 `SECONDARY_WIDTH`（`96`）副指标（标签简写 `股息`/`资产`/`占比`）使各行条长一致；本人行 `COLOR_SELECTED`。构成色复用 `COLOR_SECTION`：可用余额翡翠绿 `jade`、冻结资金/新股返税琥珀金 `amber`、股票持仓/持股股息星辰蓝 `blue`、圣殿资产/圣殿股息水晶紫 `violet`，不另设专属色板。`Movement` 用 bid/ask 涨跌幅徽标（`quoteStyles()` success/danger 底/前景对，`GrailBadge size=10 lineHeight=15`，保留 `+N/-N` 正负号），持平显示 `neutral`「持平」徽标不隐藏，新上榜显示暖金 `COLOR_ACCENT`「新进」徽标。金额与参考价小数不超过 `2` 位。明细弹窗 `GrailNavigation` 分区 `明细 / 规则`，`PartRow` 参考 `ToolHeader` 折叠平铺展开不套底色盒，税后指标纯色双列 + 竖分隔线。
- **长列表**：沿用分页、稳定键与 [TINYGRAIL_LIST_PROPS](../../src/screens/tinygrail/_/ds.ts)；共享内容面不逐行套卡。本人已注资 ICO 底层铺单色琥珀金微光 `COLOR_FUND_GLOW`（左上古下透明、`hue={false}`），不整行染色、不改内边距与高度，选中态优先 `COLOR_SELECTED`；不在同向滚动容器内嵌无限列表。

## 5. 开发边界

- **新增只进 `ui/`，`_/` 只减不增**：新组件放 `src/screens/tinygrail/ui/`，入口 `@tinygrail/ui`；页面只做业务编排；新组件不从 `_/` 反向引入旧实现、样式或图形资源。一次迁一个能力，旧入口仅转发，全部替换并验证后删除，最终清空 `_/`。
- **按用途命名，不写魔法数字**：通用值复用 `theme.ts` 语义常量；组件独有尺寸 / 断点 / 阈值在本模块集中命名，不因数值相同借用无关常量；布局由容器和数据决定，业务分支用稳定分区键，不靠标题或位置数字。
- **公共 / 私有分开**：组件各自 `index.tsx` / `styles.ts` / `types.ts`；`theme.ts` 只放设计常量；跨页面复用样式由 `surface.ts` 提供，组件样式写自身 `styles.ts` 并直接读 `_.`；`headerGradient()`、`toolPalette()`、`useAnchors()` 属于 `sacrifice`。布局用 `@components` 的 `Flex`，触碰区或需合并样式用 `flexStyle()`，不手写 `flexDirection` / `alignItems` / `justifyContent` / `flexWrap`。
- **装饰服从布局，不改数据流**：主题值在 `observer` 渲染期或 `_.memoStyles()` 读取；优先 `react-native-svg` 的 `viewBox`、少量路径、静态高光；固定渐变 `hue={false}`；装饰不抢触摸，不给列表卡常驻动画；尺寸依赖容器时测容器。组件只负责展示与输入反馈，页面 / Store 负责请求、计算、草稿、确认、埋点、返回；折叠卸载子树前核对 `useMount`、请求去重、草稿归属；先看真实调用处，优先用现有尺寸参数，不分叉业务规则。
- **状态与稳定**：`0`、缺数据、未加载、未授权、筛选无结果分别呈现；刷新保留内容与位置，读失败可原位重试，写入超时先核对结果；状态刷新、变化额 / 徽标显隐、加载态切换必须预留占位或保持行高一致，不顶动下方内容。

### 记录在案（暂不实施）

- **通用组件解耦 `skeletonType='tinygrail'`（技术债）**：目前 `src/components/image`（`types.ts` 类型与 `skeleton/utils.ts` 的 `type: 'tinygrail' | 'app'` 分支、`getShimmerColors` 直接引用 `_colorTinygrailBorder` / `_colorTinygrailIcon`）把小圣杯专属骨架样式硬编码在全局通用 `Image` / `Skeleton` 里，与通用组件本不应耦合。后续方向：通用 `Image` / `Skeleton` 只接受通用骨架色参数（或主题色 token）而不认识 `tinygrail` 字面量，`tinygrail` 骨架色对与默认 `skeletonType` 改由小圣杯侧封装注入。用户确认现状无问题，暂不改。
- **圣殿瘦长封面顶部对齐的时序备忘**：`TempleCover` 现有「单 `<Image>` 按缓存比例定尺寸 + 底层 `<Skeleton>` 托底（`skeleton={false}`）」方案实机已稳定，保持不动。根因：`FastImage` `cover` 中心裁切需画布高 `innerW * ratio` 才能露出顶部，而 `ratio` 要 `onLoad` 后才知道，因此「挂载前定准高度」与「不预暖图片缓存 / 不改高度」存在时序冲突。未来若要彻底简化，候选两条路（勿再叠隐藏探针或给可见图加透明度延迟）：① 阿里云 OSS `?x-oss-process=image/info` 取几十字节 JSON 比例并内存缓存，不进位图缓存后再一次挂载 `<Image>`（代价：每地址一次轻量元数据请求）；② 严格零额外请求，`onLoad` 只写 `ratioCache` 不改当次高度，比例跨挂载生效（代价：新图第一次居中、下次起顶部对齐）。

## 6. 验收清单

按改动选择；静态检查、模拟渲染、实机验证分开记录，未验证不勾选。

- [ ] **视觉与颜色**：同角色日夜对照；总览渐变止于行情区，经营正文纯色，夜间输入比卡面深；导航粉色、献祭暖金渐变，只读进度与滑条可区分；切换涨跌方向与网页配色时前景 / 底色成对变化，资产损耗与预警不反转。
- [ ] **布局与稳定**：窄屏、横屏、长名称、大金额、负数、缺图、字体放大；标题 / 表单 / 网格同线，单位、按钮、键盘、安全区不遮挡；刷新、变化额 / 徽标显隐、加载态切换不跳动。
- [ ] **首页实机**：普通页面与常驻底栏进入；刘海 / 灵动岛不遮圣印，头像不被两侧按钮挤偏；日夜下拉刷新、回弹、滚动到底不露异色；跨封面交易卡上下边缘可点击。
- [ ] **交互与边界**：点未展开锚点、手动中断定位、滚到底、反复展开二级内容；草稿、头像长按、封面预览、排序去重；滑条零范围 / 极值 / 手输越界 / 注资步长；资产零 / 半槽 / 满槽 / 超额；精炼 `24/25`；星级 `4/5`、`24/25`、`124/125`。
- [ ] **交易安全**：切换涨跌色、余额不足、未授权、取消、连点、超时、成功回执；用模拟数据，不用真实扣款。
- [ ] **回归**：原有入口、请求参数、精度、返回位置、埋点；受影响文件 ESLint、组件结构、相关测试；公共组件至少查一个紧凑和一个完整调用处。