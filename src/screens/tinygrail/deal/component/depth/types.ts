/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import type { TinygrailDepthPoint } from '@types'

export type Props = {
  /** 买卖方向 */
  side: 'bid' | 'ask'
}

export type BarProps = Pick<LevelProps, 'side' | 'width'> & {
  /** 盘口方向色，记录默认灰色 */
  color?: string
  /** 盘口按压高亮 */
  pressed?: boolean
}

export type LevelProps = Props &
  TinygrailDepthPoint & {
    /** 累计深度百分比 */
    width: number

    /** 本人挂单 */
    isMine: boolean
  }
