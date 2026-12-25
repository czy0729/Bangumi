/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 *
 * 名次水印样式
 */
import { IOS } from '@constants'
import { _ } from '@stores'
import { RANK_MARK } from './ds'

export const memoStyles = _.memoStyles(() => ({
  rank: {
    position: 'absolute',
    top: 0,
    right: RANK_MARK.right,
    minWidth: RANK_MARK.minWidth,
    zIndex: 2
  },
  rankShift: {
    right: RANK_MARK.rightShifted,
    alignItems: 'flex-end'
  },
  text: {
    fontFamily: IOS ? 'Avenir' : undefined,
    fontStyle: 'italic',
    fontWeight: '900',
    letterSpacing: RANK_MARK.letterSpacing + _.letterSpacing,
    opacity: _.select(0.8, 0.64)
  },
  textLg: {
    ..._.fontSize(RANK_MARK.fontSize.lg)
  },
  textMd: {
    ..._.fontSize(RANK_MARK.fontSize.md)
  },
  textSm: {
    ..._.fontSize(RANK_MARK.fontSize.sm)
  },
  textXs: {
    ..._.fontSize(RANK_MARK.fontSize.xs)
  },
  hidden: {
    opacity: 0
  }
}))