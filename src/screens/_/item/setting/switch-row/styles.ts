/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 开关设置行样式
 */
import { _ } from '@stores'
import { ACTION_SIZE, ICON_GAP, ICON_WIDTH, TAIL_GAP } from './ds'

export const memoStyles = _.memoStyles(() => ({
  item: {
    minHeight: 52,
    paddingVertical: 4,
    paddingHorizontal: _._wind
  },
  sub: {
    paddingStart: 20,
    marginStart: _._wind + 8,
    marginBottom: 12,
    borderStartWidth: 2,
    borderStartColor: _.colorBorder
  },
  main: {
    minHeight: ACTION_SIZE
  },
  text: {
    flex: 1,
    minWidth: 0
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ICON_WIDTH,
    height: ICON_WIDTH,
    marginEnd: ICON_GAP
  },
  information: {
    marginTop: 4
  },
  actions: {
    flexShrink: 0
  },
  help: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ACTION_SIZE,
    height: ACTION_SIZE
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
    minHeight: ACTION_SIZE,
    marginStart: TAIL_GAP
  }
}))
