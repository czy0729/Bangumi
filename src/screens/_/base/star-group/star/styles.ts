/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 单颗评分按钮样式
 */
import { _ } from '@stores'
import { CELL_WIDTH } from '../ds'

export const styles = _.create({
  star: {
    alignItems: 'center',
    justifyContent: 'center',
    width: CELL_WIDTH,
    height: 36,
    overflow: 'hidden'
  },
  clip: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CELL_WIDTH,
    height: 36,
    overflow: 'hidden'
  }
})
