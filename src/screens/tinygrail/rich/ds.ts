/*
 * @Author: czy0729
 * @Date: 2021-03-05 14:50:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:35:00
 *
 * 番市首富页面常量
 */
import { ROW_AVATAR_SIZE, SPACE } from '@tinygrail/ui'

export const COMPONENT = 'TinygrailRich'

export const TABS = [
  {
    title: '总资产',
    key: 'assets'
  },
  {
    title: '周股息',
    key: 'dividend'
  },
  {
    title: '流动资产',
    key: 'liquid'
  }
] as const

/** 榜单标题 */
export const BOARD_TITLES: Record<string, string> = {
  assets: '财富榜',
  dividend: '股息榜',
  liquid: '流动榜'
}

/** 明细弹窗导航分区 */
export const DETAIL_TABS = ['明细', '规则'] as const

/** 单页 100 条本地分批放出条数 */
export const RICH_LIST_LIMIT = 25

/** 榜单条目估算高度（头像 + 卡片上下内距 + 卡间距） */
export const RICH_ITEM_ESTIMATE_HEIGHT = ROW_AVATAR_SIZE + SPACE.row * 2 + SPACE.block

/** 番市首富 TOP 100 排序键（取最近活跃时间） */
export const RICH_SORT = '1/100' as const

/** 构成星芒标记尺寸 */
export const WEALTH_STAR_SIZE = 9
