/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:32:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const styles = _.create({
  name: {
    flexShrink: 1,
    marginRight: SPACE.inline
  },
  price: {
    fontVariant: ['tabular-nums']
  },
  badges: {
    flex: 1,
    columnGap: SPACE.inline,
    rowGap: SPACE.micro,
    marginRight: SPACE.inline
  }
})
