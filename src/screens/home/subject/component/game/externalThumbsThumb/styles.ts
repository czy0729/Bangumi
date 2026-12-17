/*
 * @Author: czy0729
 * @Date: 2026-12-18 07:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 07:30:00
 */
import { _ } from '@stores'
import { THUMB_HEIGHT, THUMB_WIDTH } from '../externalThumbs/ds'

export const memoStyles = _.memoStyles(() => ({
  image: {
    width: THUMB_WIDTH,
    height: THUMB_HEIGHT,
    borderRadius: _.radiusSm,
    backgroundColor: _.select(_.colorBg, _.colorDarkModeLevel2),
    marginLeft: _.sm,
    overflow: 'hidden'
  },
  side: {
    marginLeft: 0,
    overflow: 'hidden'
  },
  mask: {
    position: 'absolute',
    ..._.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.64)',
    pointerEvents: 'none'
  },
  label: {
    opacity: 0.58
  },
  sub: {
    marginTop: 2,
    opacity: 0.4
  }
}))
