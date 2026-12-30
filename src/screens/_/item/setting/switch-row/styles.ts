/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 18:00:00
 *
 * 开关设置行样式
 */
import { _ } from '@stores'
import { ACTION_SIZE, TAIL_GAP } from './ds'

export const styles = _.create({
  heading: {
    flex: 1,
    minWidth: 0
  },
  title: {
    flexShrink: 1
  },
  helpText: {
    flexShrink: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    minWidth: ACTION_SIZE,
    minHeight: ACTION_SIZE
  },
  tail: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: ACTION_SIZE,
    marginStart: TAIL_GAP
  }
})
