/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 开关设置行参数
 */
import type { Props as ItemSettingProps } from '../types'

export type Props = Pick<
  ItemSettingProps,
  | 'contentStyle'
  | 'icon'
  | 'hd'
  | 'ft'
  | 'information'
  | 'informationStyle'
  | 'informationType'
  | 'filter'
  | 'sub'
  | 'switchStatus'
  | 'switchError'
  | 'children'
  | 'onInfoPress'
> &
  Required<Pick<ItemSettingProps, 'hdSize'>>
