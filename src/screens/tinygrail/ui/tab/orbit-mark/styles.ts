/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 选中星轨标记样式
 */
import { _ } from '@stores'
import { COLOR_TAB, SPACE } from '../../theme'

export const memoStyles = _.memoStyles(() => ({
  indicator: { position: 'absolute', bottom: SPACE.micro, alignSelf: 'center' },
  crystal: { color: _.select(...COLOR_TAB) }
}))
