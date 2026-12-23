/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:36:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import type { Navigation } from '@types'
import type Store from './store'
import type { TempleTabKey } from './ds'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}

export type ListProps = {
  tab: TempleTabKey
}

export type TempleGridItem = {
  key: string
  characterId: string
  cover: string
  name: string
  ownerName: string
  ownerUserId?: string
  avatar?: string
  level?: number
  refine?: number
  assets: number
  sacrifices: number
  showRank: boolean
}
