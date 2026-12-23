/*
 * @Author: czy0729
 * @Date: 2024-03-04 18:20:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-02-07 08:00:27
 */
import type { Tool, TradeType } from './types'

export const TRADES: { title: string; type: TradeType }[] = [
  { title: '买单', type: 'bid' },
  { title: '卖单', type: 'asks' },
  { title: '拍卖', type: 'auction' }
]

export const DISCOVER: Tool[] = [
  { title: '热门榜单', pathname: 'TinygrailOverview', icon: 'md-whatshot' },
  { title: 'ICO 榜单', pathname: 'TinygrailICO', icon: 'md-attach-money' },
  { title: '每周萌王', pathname: 'TinygrailTopWeek', icon: 'md-favorite-outline' },
  { title: '番市首富', pathname: 'TinygrailRich', icon: 'md-money' },
  { title: '英灵殿', pathname: 'TinygrailValhall', icon: 'md-looks' },
  { title: '最新圣殿', pathname: 'TinygrailTemples', icon: 'md-image-aspect-ratio' },
  { title: '通天塔 (β)', pathname: 'TinygrailStar', icon: 'md-change-history' },
  { title: '圣殿对战', pathname: 'TinygrailDuel', icon: 'md-videogame-asset' }
]

export const TOOLS: Tool[] = [
  { title: '资金日志', pathname: 'TinygrailLogs', icon: 'md-insert-chart-outlined' },
  { title: '我的道具', pathname: 'TinygrailItems', icon: 'md-workspaces-outline' },
  { title: '游戏指南', pathname: 'TinygrailWiki', icon: 'md-chrome-reader-mode' }
]
