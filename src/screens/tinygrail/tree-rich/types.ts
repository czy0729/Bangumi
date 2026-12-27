/*
 * @Author: czy0729
 * @Date: 2022-11-11 02:11:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 前百首富树图数据
 */
import type { TinygrailRichItem, WithNavigation } from '@types'
import type Store from './store'

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>

export type Member = Pick<
  TinygrailRichItem,
  'userId' | 'nickname' | 'avatar' | 'assets' | 'total' | 'share' | 'principal'
>
