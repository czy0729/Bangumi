/*
 * @Author: czy0729
 * @Date: 2022-11-09 05:43:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:35:02
 */
import type { MonoId, Navigation } from '@types'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}

export type Params = {
  ids?: MonoId[]
  name?: string
}
