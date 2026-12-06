/*
 * @Author: czy0729
 * @Date: 2022-11-08 16:57:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:33:46
 */
import type { Navigation } from '@types'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}
