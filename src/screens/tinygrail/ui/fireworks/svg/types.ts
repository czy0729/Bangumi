/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 经典烟花动画参数
 */
import type { Props as FireworksProps } from '../types'

export type Props = Pick<FireworksProps, 'onFinish'> & {
  skyOpacity?: number
}

export type FlareProps = {
  id: string
  color: string
  edge: number
}
