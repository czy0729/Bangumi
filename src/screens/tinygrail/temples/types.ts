/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:36:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import type { Navigation } from '@types'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}

export type TempleLastItem = {
  id: number | string
  avatar?: string
  userId: string
  cover?: string
  name: string
  nickname?: string
  level?: number
  rate?: number
  assets: number
  sacrifices: number
}
