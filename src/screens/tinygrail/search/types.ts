/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:21:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:35:39
 */
import type { TinygrailCharacterSearchItem, WithNavigation } from '@types'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = WithNavigation<{
  $: StoreType
}>

export type SearchItem = TinygrailCharacterSearchItem & {
  /** 归一化角色 ID */
  id: number
}

export type HistoryEntryProps = {
  /** 角色 ID */
  id: string

  /** 封面边长 */
  width: number

  /** 点击移除记录 */
  editing: boolean
}
