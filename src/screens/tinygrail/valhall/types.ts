/*
 * @Author: czy0729
 * @Date: 2022-11-08 19:50:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:10:00
 */
import type { Navigation } from '@types'
import type { TABS } from './ds'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}

export type Direction = '' | 'up' | 'down'

export type TabsKey = (typeof TABS)[number]['key']
