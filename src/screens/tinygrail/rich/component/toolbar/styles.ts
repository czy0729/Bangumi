/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 03:35:00
 *
 * 番市首富工具栏样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { NARROW_WIDTH, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  wrap: {
    paddingHorizontal: _.window.width < NARROW_WIDTH ? SPACE.block : SPACE.page,
    paddingTop: SPACE.row,
    paddingBottom: SPACE.block,
    gap: SPACE.row
  },
  head: { ...flexStyle({ justify: 'between' }), gap: SPACE.row },
  title: { ...flexStyle(), gap: SPACE.inline },
  titleText: { color: _.colorTinygrailPlain }
}))
