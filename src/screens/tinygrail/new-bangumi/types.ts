/*
 * @Author: czy0729
 * @Date: 2022-11-08 19:29:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:34:49
 */
import type { Navigation } from '@types'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}
