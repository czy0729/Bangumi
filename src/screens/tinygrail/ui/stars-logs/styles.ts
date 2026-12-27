/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志抽屉样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { colorMask } from '@styles'
import { COLOR_LINE, CONTROL, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  logs: {
    position: 'absolute',
    zIndex: 2,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  },
  wrap: {
    position: 'absolute',
    zIndex: 3,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  },
  mask: {
    flex: 1,
    backgroundColor: colorMask
  },
  panel: {
    position: 'absolute',
    zIndex: 4,
    top: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    backgroundColor: _.colorTinygrailContainer
  },
  edge: {
    position: 'absolute',
    zIndex: 1,
    top: 0,
    bottom: 0,
    left: 0,
    width: _.hairlineWidth,
    backgroundColor: _.select(...COLOR_LINE)
  },
  safe: {
    flex: 1
  },
  header: {
    minHeight: CONTROL.touch,
    paddingLeft: SPACE.page,
    paddingRight: SPACE.row
  },
  controls: {
    paddingHorizontal: SPACE.page,
    paddingBottom: SPACE.row,
    gap: SPACE.row
  },
  titleRow: {
    ...flexStyle(),
    gap: SPACE.row,
    minWidth: 0
  }
}))
