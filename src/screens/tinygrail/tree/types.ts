/*
 * @Author: czy0729
 * @Date: 2022-11-09 07:14:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产分析数据
 */
import type { TINYGRAIL_ASSETS_TYPE } from '@constants'
import type { TinygrailItem, WithNavigation } from '@types'
import type Store from './store'

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>

export type Params = {
  userName?: string
  name?: string
}

export type Scope = (typeof TINYGRAIL_ASSETS_TYPE)[number]['value']

export type Holding = Pick<TinygrailItem, 'id' | 'name' | 'icon' | 'cover'> & {
  stock?: TinygrailItem
  temple?: TinygrailItem
  price?: number
}
