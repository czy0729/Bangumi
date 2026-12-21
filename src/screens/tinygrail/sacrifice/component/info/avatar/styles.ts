/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:30:00
 *
 * 角色头像样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { RADIUS } from '@tinygrail/ui'

export const styles = _.create({
  avatar: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    backgroundColor: '#253650',
    borderWidth: 1,
    borderColor: '#ffffff40'
  },
  initial: { color: '#ffffff' }
})