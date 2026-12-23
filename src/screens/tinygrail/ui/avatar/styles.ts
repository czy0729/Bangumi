/*
 * @Author: czy0729
 * @Date: 2026-12-23 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 10:00:00
 *
 * 小圣杯角色头像样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_LINE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  avatar: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    overflow: 'hidden',
    backgroundColor: '#253650',
    borderWidth: 1,
    borderColor: _.select(...COLOR_LINE)
  }
}))