/*
 * @Author: czy0729
 * @Date: 2022-06-13 12:45:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 评分按钮组样式 (单颗星的样式在 star/styles.ts)
 */
import { _ } from '@stores'
import { CELL_WIDTH, ITEMS } from './ds'

export const memoStyles = _.memoStyles(() => ({
  desc: {
    height: 22
  },
  score: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  points: {
    width: _.device(46, 54) + Math.max(0, _.fontSizeAdjust) * 3,
    fontVariant: ['tabular-nums']
  },
  rating: {
    width: _.device(64, 76) + Math.max(0, _.fontSizeAdjust) * 4,
    marginLeft: _.xs
  },
  touchClear: {
    justifyContent: 'center',
    height: 22,
    paddingHorizontal: _.sm,
    borderRadius: _.radiusSm,
    overflow: 'hidden'
  },
  stars: {
    width: ITEMS.length * CELL_WIDTH,
    height: 36,
    marginHorizontal: -4,
    marginTop: _.xs
  }
}))
