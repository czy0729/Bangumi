/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:36:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:36:18
 */
import type { Navigation } from '@types'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}
