/*
 * @Author: czy0729
 * @Date: 2026-12-20 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 资产重组板块配置
 */
import Auction from '../auction'
import Items from '../items'
import Refine from '../refine'
import Sacrifice from '../sacrifice'
import Starforces from '../starforces'
import Temples from '../temples'
import Users from '../users'

import type { Tool } from './types'

export const TOOLS: readonly Tool[] = [
  {
    title: '献祭',
    Panel: Sacrifice,
    expanded: $ => $.state.showSacrifice,
    toggle: $ => $.toggleSacrifice()
  },
  {
    title: '通天塔',
    Panel: Starforces,
    expanded: $ => $.state.showStarForces,
    toggle: $ => $.toggleStarForces()
  },
  {
    title: '精炼',
    Panel: Refine,
    expanded: $ => $.state.showRefine,
    toggle: $ => $.toggleRefine()
  },
  {
    title: '道具',
    Panel: Items,
    expanded: $ => $.state.showItems,
    toggle: $ => $.toggleItems()
  },
  {
    title: '竞拍',
    Panel: Auction,
    expanded: $ => $.state.showAuction,
    toggle: $ => $.toggleAuction()
  },
  {
    title: '固定资产',
    Panel: Temples,
    expanded: $ => $.state.showTemples,
    toggle: $ => $.toggleTemples()
  },
  {
    title: '董事会',
    Panel: Users,
    expanded: $ => $.state.showUsers,
    toggle: $ => $.toggleUsers()
  }
]
