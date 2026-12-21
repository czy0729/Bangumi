/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 圣殿精炼分区布局
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_WASH, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  details: { marginTop: SPACE.block },
  preview: {
    ...flexStyle({ justify: 'between', wrap: 'wrap' }),
    gap: SPACE.inline,
    paddingHorizontal: SPACE.block,
    paddingVertical: SPACE.row,
    marginBottom: SPACE.block,
    backgroundColor: _.select(...COLOR_WASH)
  }
}))
