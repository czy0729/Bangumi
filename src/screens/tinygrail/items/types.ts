/*
 * @Author: czy0729
 * @Date: 2022-11-08 16:31:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-02-07 07:47:00
 */
import type { ITEMS_TYPE } from '@tinygrail/_/characters-modal'
import type { Id, Navigation } from '@types'
import type Store from './store'

export type Ctx = {
  $: InstanceType<typeof Store>
  navigation?: Navigation
}

export type ItemsKeys = keyof typeof ITEMS_TYPE

export type ItemsType = (typeof ITEMS_TYPE)[keyof typeof ITEMS_TYPE]

export type ItemUseParams = {
  title?: ItemsKeys
  monoId: Id
  toMonoId: Id
  amount: number
  isTemple: boolean
  isDownSacrifices?: boolean
}

/** 道具主题色档位 */
export type ItemAccentKey = 'violet' | 'blue' | 'amber' | 'coral' | 'jade'

/** 道具卡面展示元数据 */
export type ItemMeta = {
  /** 功能短标签 */
  tag: string

  /** 主题色档位 */
  accent: ItemAccentKey
}
