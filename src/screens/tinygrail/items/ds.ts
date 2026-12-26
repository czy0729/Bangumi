/*
 * @Author: czy0729
 * @Date: 2024-03-16 16:14:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 23:00:00
 */
import type { ItemMeta } from './types'

export const COMPONENT = 'TinygrailItems'

export const ITEM_ART_WIDTH = 108

export const ITEM_ICON_SIZE = 68

export const MEMO_AVATAR_SIZE = 28

export const ITEM_META: Record<string, ItemMeta> = {
  混沌魔方: {
    tag: '随机夺股',
    accent: 'violet'
  },
  虚空道标: {
    tag: '定向夺股',
    accent: 'blue'
  },
  星光碎片: {
    tag: '烧股补塔',
    accent: 'amber'
  },
  闪光结晶: {
    tag: '星力攻击',
    accent: 'coral'
  },
  鲤鱼之眼: {
    tag: '幻想乡转移',
    accent: 'jade'
  }
}

export const GRADIENT_START = { x: 0, y: 0 } as const

export const GRADIENT_END = { x: 1, y: 1 } as const
