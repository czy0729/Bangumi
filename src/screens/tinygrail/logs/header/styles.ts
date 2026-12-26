/*
 * @Author: czy0729
 * @Date: 2026-12-26 21:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:40:00
 *
 * 资金日志页头样式
 */
import { RADIUS, SPACE } from '@tinygrail/ui'

export const styles = {
  touch: {
    padding: SPACE.row,
    marginRight: SPACE.inline,
    borderRadius: RADIUS.sm,
    overflow: 'hidden' as const
  },
  label: {
    marginLeft: SPACE.inline
  }
} as const
