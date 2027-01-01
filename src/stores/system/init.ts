/*
 * @Author: czy0729
 * @Date: 2019-07-13 14:00:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 系统设置初始值
 */
import {
  IOS,
  MENU_MAP,
  MODEL_SETTING_CDN_ORIGIN,
  MODEL_SETTING_HOME_ANIME_INFO_INLINE,
  MODEL_SETTING_HOME_COUNT_VIEW,
  MODEL_SETTING_HOME_GRID_COVER_LAYOUT,
  MODEL_SETTING_HOME_LAYOUT,
  MODEL_SETTING_HOME_SORTING,
  MODEL_SETTING_INITIAL_PAGE,
  MODEL_SETTING_LIVE2D_MODEL,
  MODEL_SETTING_SERVER_STATUS,
  MODEL_SETTING_SUBJECT_SPLIT_STYLES,
  MODEL_SETTING_TRANSITION,
  MODEL_SETTING_USER_GRID_NUM,
  PAD,
  VERSION_GITHUB_RELEASE,
  WEB
} from '@constants'
import { radiusMd } from '@styles'

import type { MUSUME_PROMPT } from '@utils/kv/ds'
import type { MenuItem, Paths, SettingLive2DScale } from '@types'
import type {
  Advance,
  HomeRenderTabs,
  HomeTabs,
  LayoutValue,
  LikeRec,
  ServerStatus,
  TrackIds,
  UserRemark
} from './types'

export const NAMESPACE = 'System'

// -------------------- init --------------------
/** 条目页面 */
export const INIT_SUBJECT_LAYOUT = {
  /** 其他用户收藏数量 */
  showCount: true as LayoutValue,

  /** 进度输入框 */
  showEpInput: true as LayoutValue,

  /** 自定义放送时间块 */
  showCustomOnair: true as LayoutValue,

  /** 页面头部关系 */
  showRelation: true as LayoutValue,

  /** 本地目录信息 */
  showSMB: true as LayoutValue,

  /** 页面标签 */
  showTags: true as LayoutValue,

  /** 简介 */
  showSummary: true as LayoutValue,

  /** 简介 */
  showInfo: true as LayoutValue,

  /** 预览图 */
  showThumbs: true as LayoutValue,

  /** 游戏条目游戏更多信息 */
  showGameInfo: true as LayoutValue,

  /** 评分 */
  showRating: true as LayoutValue,

  /** 角色 */
  showCharacter: true as LayoutValue,

  /** 制作人员 */
  showStaff: true as LayoutValue,

  /** 动漫巡礼信息 */
  showAnitabi: true as LayoutValue,

  /** 关联 */
  showRelations: true as LayoutValue,

  /** 目录 */
  showCatalog: (false || WEB) as LayoutValue,

  /** 动态 */
  showRecent: (false || WEB) as LayoutValue,

  /** 日志 */
  showBlog: (false || WEB) as LayoutValue,

  /** 帖子 */
  showTopic: (false || WEB) as LayoutValue,

  /** 猜你喜欢 */
  showLike: (false || WEB) as LayoutValue,

  /** 吐槽 */
  showComment: true as LayoutValue
} as const

/** 发现页自定义菜单 */
export const INIT_DISCOVERY_MENU = Object.keys(MENU_MAP)

/** 默认设置 */
export const INIT_SETTING = {
  /** 简体转繁体 */
  s2t: false,

  /** 简体转繁体词库 */
  s2tLocal: 'tw' as 'tw' | 'hk',

  /** 文字排版 */
  spacing: false,

  /** 黑暗模式是否纯黑 */
  deepDark: true,

  /** 头像是否圆形 */
  avatarRound: false,

  /** 默认的封面圆角大小 (已不支持修改) */
  coverRadius: radiusMd,

  /* 圆角过渡 */
  squircle: WEB,

  /** 使用 CDN 加速 */
  cdn: false,

  /** CDN 源头 (已不支持修改) */
  cdnOrigin: MODEL_SETTING_CDN_ORIGIN.getValue('magma'),

  /** 头像启用付费 CDN */
  cdnAvatarV2: false,

  /** 是否中文优先 */
  cnFirst: true,

  /** 屏蔽敏感条目 */
  filter18x: false,

  /** 屏蔽默认头像用户相关信息 */
  filterDefault: false,

  /** 章节热力图 */
  heatMap: true,

  /** 章节标记参与过的讨论 */
  epRepliedDot: true,

  /** 打开外部浏览器前复制网址 */
  openInfo: true,

  /** 接管系统长按文字菜单 (Android) */
  processText: true,

  /** 显示用户站龄 */
  userAge: false,

  /** 显示用户站龄时, 当少于 1 年时, 显示月份 */
  userAgeType: 'year' as 'year' | 'month',

  /** 隐藏他人评分 */
  hideScore: false,

  /** 图片渐出 */
  imageFadeIn: true,

  /** 片假名终结者 */
  katakana: false,

  /** Bangumi 娘话语 */
  speech: true,

  /** 震动反馈 */
  vibration: IOS,

  /** 主题跟随系统 */
  autoColorScheme: false,

  /** 是否允许点击 LOGO 切换主题 */
  logoToggleTheme: false,

  /** 封面拟物 */
  coverThings: true,

  /** 首页显示游戏分类 */
  showGame: false,

  /** 是否开启小圣杯玩法 */
  tinygrail: false,

  /** 小圣杯是否缩短资产数字显示 */
  xsbShort: true,

  /** 在全局中, 是否长按用户头像也显示小圣杯缩略资产 */
  avatarAlertTinygrailAssets: false,

  /** 小圣杯角色头像使用圆形 */
  tinygrailAvatarRound: true,

  /** 小圣杯首页圆环动画 */
  tinygrailRingAnimation: false,

  /** 小圣杯首页白天场景 */
  tinygrailDayScene: 'white' as
    | 'white'
    | 'snow'
    | 'lake'
    | 'wheat'
    | 'sakura'
    | 'windmill'
    | 'meadow'
    | 'hanaikada'
    | 'sunflower'
    | 'afterSchool',

  /** 小圣杯首页夜间场景 */
  tinygrailNightScene: 'ink' as
    | 'ink'
    | 'gold'
    | 'summer'
    | 'rain'
    | 'aurora'
    | 'prayer'
    | 'tsukuyomi'
    | 'cosmonaut',

  /** 小圣杯自动播放精炼烟花 */
  tinygrailFireworks: true,

  /** 小圣杯烟花效果 */
  tinygrailFireworksMode: 'svg' as 'svg' | 'webview',

  /** 回复是否显示来源 */
  source: false,

  /** 时光机网格个数 */
  userGridNum: MODEL_SETTING_USER_GRID_NUM.getValue('4'),

  /** 时光机分页 */
  userPagination: true,

  /** 时光机列表布局 */
  userList: true,

  /** 时光机显示条目年份 */
  userShowYear: true,

  /** 时光机页面也显示收藏管理按钮 */
  userShowManage: false,

  /** 时光机视差背景 */
  userSensor: false,

  /** 时光机评论是否使用平铺布局 */
  userCommentsFull: true,

  /** 时光机评论默认显示行数 */
  userCommentsLines: 8,

  /** 用户备注 */
  userRemark: {} as UserRemark,

  /** 空间番剧自动折叠 */
  zoneCollapse: false,

  /** 空间番剧标题居中 */
  zoneAlignCenter: true,

  /** 空间视差背景 */
  zoneSensor: false,

  /** 启动页 */
  initialPage: MODEL_SETTING_INITIAL_PAGE.getValue('进度'),

  /** 首屏底栏页面是否懒加载 */
  bottomTabLazy: true,

  /** 切页动画 */
  transition: MODEL_SETTING_TRANSITION.getValue('水平'),

  /** 是否显示正版播放源 */
  showLegalSource: WEB,

  /** 是否看过时自动完成所有进度 */
  autoCompleteEps: false,

  /** 是否读过时自动完成所有章节、卷数 */
  autoCompleteBooks: false,

  /** 首页列表是否显示搜索框 */
  homeFilter: true,

  /** 首页条目是否显示搜索源头 */
  homeOrigin: false as LayoutValue,

  /** 首页条目是否一直显示放送时间 */
  homeOnAir: false,

  /** 首页是否下沉已放送章节看完的条目 */
  homeSortSink: true,

  /** 长篇动画从最后看过开始显示 */
  homeEpStartAtLastWathed: true,

  /** 首页底栏项 */
  homeRenderTabs: ['Discovery', 'Timeline', 'Home', 'Rakuen', 'User'] as HomeRenderTabs,

  /** 首页进度选项卡类型范围 */
  homeTabs: ['all', 'anime', 'book', 'real'] as HomeTabs,

  /** 首页收藏布局 */
  homeLayout: MODEL_SETTING_HOME_LAYOUT.getValue('列表'),

  /** 首页收藏列表布局时, 是否紧凑显示列表项 */
  homeListCompact: false,

  /** 首页动画额外信息显示位置: 0=不显示, 1=底部单独一行, 2=随在追人数行 */
  homeAnimeInfoInline: MODEL_SETTING_HOME_ANIME_INFO_INLINE.getValue('不显示'),

  /** 首页收藏网格布局时, 条目封面形状 */
  homeGridCoverLayout: MODEL_SETTING_HOME_GRID_COVER_LAYOUT.getValue('正方形'),

  /** 首页收藏网格布局时, 是否显示条目标题 */
  homeGridTitle: true,

  /** 首页收藏网格布局时, 较少章节按钮时, 是否自适应宽度 */
  homeGridEpAutoAdjust: true,

  /** 首页放送数字显示 */
  homeCountView: MODEL_SETTING_HOME_COUNT_VIEW.getValue('A'),

  /** 首页收藏排序 */
  homeSorting: MODEL_SETTING_HOME_SORTING.getValue('网页'),

  /** 首页右上角自定义功能 (左) */
  homeTopLeftCustom: 'Calendar' as Paths,

  /** 首页右上角自定义功能 (右) */
  homeTopRightCustom: 'Search' as Paths,

  /** 首页左上角自定义功能 (提醒按钮右侧 / 额外) */
  homeTopExtraCustom: '' as Paths,

  /** 发现页自定义菜单 */
  discoveryMenu: [...INIT_DISCOVERY_MENU] as MenuItem['key'][],

  /** 发现页今日放送 */
  discoveryTodayOnair: true,

  /** 发现页封面高清 (档位升一级) */
  discoveryHiRes: true,

  /** 发现菜单一列个数 */
  discoveryMenuNum: 5 as 4 | 5,

  /** @deprecated 发现页看板娘 live-2d */
  live2D: false,

  /** 发现页看板娘 live-2d */
  live2DV2: false,

  /** 发现页看板娘 live-2d 点击发声 */
  live2DVoice: false,

  /** 发现页看板娘 live-2d 模型 */
  live2DModel: MODEL_SETTING_LIVE2D_MODEL.getValue('全自动 Bangumi 娘'),

  /** 发现页看板娘 live-2d 渲染大小 */
  live2dScale: '中' as SettingLive2DScale,

  /** 首页 LOGO 旁显示服务可用性的时机 */
  serverStatus: MODEL_SETTING_SERVER_STATUS.getValue('中断时'),

  /** 服务可用性呼吸灯效果 */
  serverStatusBreathing: true,

  /** 是否不使用字体 */
  customFontFamily: false,

  /** 时间胶囊点击条目显示 Popable */
  timelinePopable: true,

  /** 是否公开使用在线状态 */
  onlineStatus: false,

  /** 条目标签是否展开 */
  subjectTagsExpand: true,

  /** 条目标签是否显示优于同类型百分比 */
  subjectTagsRec: WEB,

  /** 条目发布日期是否显示到月份 */
  subjectShowAirdayMonth: true,

  /** 条目简介、详情是否展开，否则跳转到新页面展示 */
  subjectHtmlExpand: false,

  /** 条目详情中，是否把条目的别名提前展示 */
  subjectPromoteAlias: false,

  /** 条目不同板块间是否显示分割线 (支持多种样式) */
  subjectSplitStyles: MODEL_SETTING_SUBJECT_SPLIT_STYLES.getValue('不显示'),

  /** 条目对吐槽中的斜杠进行换行 */
  subjectCommentSplit: false,

  /** 条目关联页面项显示封面 **/
  subjectLinkCover: true,

  /** 条目关联页面项显示评分 **/
  subjectLinkRating: true,

  /** 条目关联页面项显示收藏状态 **/
  subjectLinkCollected: false,

  /** 条目关联页面是否不使用客户端推荐字体 (true: 默认不使用, 使用系统字体) */
  subjectLinkCustomFontFamily: true,

  /** 条目动态类型 */
  subjectRecentType: '全站' as '全站' | '好友',

  /** 突出显示源头按钮 */
  focusOrigin: WEB,

  /** 若有自定义跳转隐藏通用源头按钮 */
  focusAction: false,

  /** 图片加载骨架屏动画 */
  imageSkeleton: true,

  /** 放送提醒菜单增加导出 ICS */
  exportICS: false,

  /** 追踪用户动画评论 IDs */
  commentAnime: [] as TrackIds,

  /** 追踪用户书籍评论 IDs */
  commentBook: [] as TrackIds,

  /** 追踪用户游戏评论 IDs */
  commentGame: [] as TrackIds,

  /** 追踪用户音乐评论 IDs */
  commentMusic: [] as TrackIds,

  /** 追踪用户三次元评论 IDs */
  commentReal: [] as TrackIds,

  /** 追踪用户收藏时间线 IDs */
  collectionTimelines: [] as TrackIds,

  /** 是否启用 webhook */
  webhook: false,

  /** webhook 地址 */
  webhookUrl: '',

  /**
   * 猜你喜欢推荐分数是否添加对应维度权重
   * ['自己评分', '收藏状态', '条目排名', '条目分数', '已看集数',
   *  '自己点评', '私密收藏', '最近收藏', '标签倾向', '多次推荐']
   */
  likeRec: [1, 1, 1, 1, 1, 1, 1, 0, 1, 0] as LikeRec,

  /** 猜你喜欢显示已收藏条目 */
  likeCollected: true,

  /** 主 Tab 分组工具栏与悬浮导航 (Android) */
  navigationRedesign: false,

  /** 启用毛玻璃布局 (android) */
  androidBlur: WEB,

  /** 毛玻璃: 首屏页面顶部 (android) */
  blurTopTabs: WEB,

  /** 毛玻璃: 首屏页面底部 (android) */
  blurBottomTabs: WEB,

  /** 毛玻璃: 输入框 (android) */
  blurInput: WEB,

  /** 毛玻璃: 轻提示 (android) */
  blurToast: WEB,

  /** 毛玻璃: 弹窗与浮层 (android) */
  blurModal: WEB,

  /** 自定义百度翻译 APP ID */
  baiduAppId: '',

  /** 自定义百度翻译密钥 */
  baiduKey: '',

  /** 翻译引擎 */
  translateEngine: 'baidu' as 'baidu' | 'deeplx' | 'gemini',

  /** 全局禁用代理 (开启后即使代理设置有值也不走代理) */
  workerProxyDisabled: true,

  /** 支持者节点 (镜像反代模式下由内置节点接管, 下方所有代理设置不再生效) */
  workerPreset: '' as '' | 'supporter',

  /** Worker 代理地址 (替换 Host) */
  workerProxy: '',

  /** Worker 代理地址 (替换 Api) */
  workerApiProxy: '',

  /** Worker Lain 代理地址 (替换图片 Host) */
  workerLainProxy: '',

  /** Worker 代理是否为直连模式 (通常在不走 worker 走 Nginx 情况下开启, 开启下仅替换 Host 和 Api, 不转换 Header) */
  workerProxyDirect: true,

  /** Worker 代理密钥 (对 Host 和 Api 都生效)  */
  workerSecret: '',

  /** Worker Lain 代理密钥 (对图片生效) */
  workerLainSecret: '',

  /** ECH 代理开关 (Android, 通过本地 MITM 代理绕过 SNI 封锁) */
  echProxyEnabled: false,

  /** 置顶游戏时长类型 */
  pinnedGameDuration: '' as 'mainStory' | 'mainExtra' | 'completionist' | '',

  /** 看板娘锐评人格 */
  musumePrompt: 'bangumi' as keyof typeof MUSUME_PROMPT,

  /** 水平方向容器左右两侧是否显示遮罩 (平板设备默认开启) */
  horizontalShowMask: !!PAD,

  /** 分页保活距离: 0 为不限制 */
  keepDistance: 2 as 0 | 1 | 2,

  /** 条目页面布局 */
  ...INIT_SUBJECT_LAYOUT
}

/** 调试模式参数 */
export const INIT_DEV_EVENT = {
  enabled: false,
  grid: true,
  text: true,
  sum: false,
  mini: false
}

/** 全屏图片画廊参数 */
export const INIT_IMAGE_VIEWER = {
  visible: false,
  imageUrls: [],
  index: 0,
  mini: false,
  useRN: false
}

export const STATE = {
  /** @deprecated 云端配置数据 */
  ota: {},

  /** 高级会员 */
  advance: false,

  /** 高级会员详情 */
  advanceDetail: {} as Record<string, Advance> & {
    _loaded: number
  },

  /** 基本设置 */
  setting: INIT_SETTING,

  /** 发行版本参数 */
  release: {
    name: VERSION_GITHUB_RELEASE,
    downloadUrl: '',
    _loaded: 0
  },

  /** 是否显示图片预览 */
  imageViewer: INIT_IMAGE_VIEWER,

  /** 服务可用性 */
  serverStatus: {
    status: '',
    message: '',
    _loaded: 0
  } as ServerStatus,

  /** 是否开发环境 */
  dev: false,

  /** 是否显示埋点统计 */
  devEvent: INIT_DEV_EVENT,

  /** @deprecated iOS 首次进入, 观看用户产生内容需有同意规则选项, 否则不能过审 */
  iosUGCAgree: false,

  /** 用于标记 APP 启动后是否进入静止期 */
  rendered: false,

  /** @deprecated 用于在 bangumi-oss ota hash 更新后, 强制刷新 APP 内所有封面 */
  hashSubjectOTALoaded: 0,

  /** 内部统计, 用于确认某个功能是否第一次使用, 键为埋点 ID (如 'Anime.to') */
  t: {} as Record<string, number>
}

export const LOADED = {
  advance: false,
  advanceDetail: false,
  dev: false,
  devEvent: false,
  iosUGCAgree: false,
  ota: false,
  release: false,
  setting: false,
  t: true
}
