/*
 * @Author: czy0729
 * @Date: 2022-07-18 14:00:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-05-16 15:18:19
 */

export const TEXTS = {
  tinygrail: {
    hd: '小圣杯',
    information:
      '人物卡片交易玩法，目前玩法已死，你也可以当成是每天的人物抽奖刮刮乐，人物塔图收集玩法罢了\nQQ 群号：1038257138'
  },
  tinygrailMode: {
    hd: '涨跌色',
    search: '绿涨红跌，红涨绿跌'
  },
  homeCustom: {
    hd: '进度页右上角入口',
    information: 'v7.3.2 后不再默认配置小圣杯入口\n若需要请手动设置'
  },
  avatarAlertTinygrailAssets: {
    hd: '全局长按用户头像显示缩略资产',
    information:
      '在小圣杯页面中长按用户头像（无论设置开启与否）即可查看缩略资产信息；若打开此设置，该功能在全客户端页面生效'
  },
  tinygrailAvatarRound: {
    hd: '角色头像圆形',
    information: '小圣杯页面中的角色头像显示为圆形，关闭后使用圆角方形'
  },
  tinygrailRingAnimation: {
    hd: '首页动画',
    information: '控制首页场景和圆环动画。系统开启「减少动态效果」时保持静止',
    search: '首页圆环动画'
  },
  tinygrailFireworksMode: {
    hd: '烟花效果',
    information: '经典版使用 SVG，粒子版使用 WebView。可在星之力日志中试放或关闭自动烟花。'
  }
} as const

export const FIREWORKS_MODES = [
  { label: '经典 SVG', value: 'svg' },
  { label: '粒子版', value: 'webview' }
] as const

export const DS = ['绿涨红跌', '红涨绿跌'] as const
