/*
 * @Author: czy0729
 * @Date: 2022-11-09 05:50:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:00:00
 *
 * 资金日志行样式
 */
import { _ } from '@stores'
import { COLOR_SECONDARY, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  head: {
    flex: 1,
    minWidth: 0,
    gap: SPACE.inline
  },
  change: {
    marginLeft: SPACE.block
  },
  balance: {
    flexShrink: 1,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  time: {
    flexShrink: 0,
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  status: {
    alignSelf: 'center',
    paddingLeft: SPACE.inline
  }
}))
