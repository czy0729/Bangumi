/*
 * @Author: czy0729
 * @Date: 2022-11-09 07:14:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:37:26
 */
import type { Navigation } from '@types'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}

export type Params = {
  userName?: string
  name?: string
}
