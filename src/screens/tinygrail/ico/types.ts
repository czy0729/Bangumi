/*
 * @Author: czy0729
 * @Date: 2022-11-08 17:45:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:34:00
 */
import type { WithNavigation } from '@types'
import type Store from './store'
import type { TABS } from './ds'

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>

export type TabsKey = (typeof TABS)[number]['key']
