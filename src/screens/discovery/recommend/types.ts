/*
 * @Author: czy0729
 * @Date: 2023-05-24 11:53:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:24:00
 */
import type { WithNavigation } from '@types'
import type Store from './store'

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>
