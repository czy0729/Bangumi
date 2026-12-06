/*
 * @Author: czy0729
 * @Date: 2025-03-04 19:18:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:36:55
 */
import type { Avatar, Navigation, UserId } from '@types'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}

export type DataItem = {
  id: string
  createTime: string
}

export type DetailItem = {
  userId: UserId
  avatar: Avatar<'l'>
  name: string
  detail: string
  color: string
  monoId: string
  monoIcoId: string
  monoAvatar: string
  monoName: string
  ts: number
}

export type LikesItem = {
  userId: UserId
  avatar: Avatar<'l'>
  name: string
}
