/*
 * @Author: czy0729
 * @Date: 2022-09-09 22:37:29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-15 20:51:17
 */
import { flexStyle } from '@components'
import { _ } from '@stores'

export const AVATAR_SIZE = 20
const INSET = _.radiusMd - _.radiusXs

export const styles = _.create({
  item: {
    marginRight: _.md
  },
  info: {
    ...flexStyle(),
    position: 'absolute',
    zIndex: 4,
    left: INSET,
    right: INSET,
    bottom: INSET,
    gap: _.xs
  },
  name: {
    flex: 1
  }
})
