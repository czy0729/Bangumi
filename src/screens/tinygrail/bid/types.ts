/*
 * @Author: czy0729
 * @Date: 2022-11-08 05:49:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:32:49
 */
import type { WithNavigation } from '@types'
import type Store from './store'
import type { TABS } from './ds'

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>

export type TabsKeys = (typeof TABS)[number]['key']

export type Params = {
  type?: TabsKeys
}

export type Direction = '' | 'up' | 'down'
