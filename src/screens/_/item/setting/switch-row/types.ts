/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 开关设置行参数
 */
import type { Props as ItemSettingProps } from '../types'

export type Props = Pick<
  ItemSettingProps,
  'icon' | 'hd' | 'ft' | 'switchError' | 'children' | 'onInfoPress'
> & {
  hdSize: number
}
