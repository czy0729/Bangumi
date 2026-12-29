/*
 * @Author: czy0729
 * @Date: 2019-09-14 20:37:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 18:00:00
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

const GRID_GAP_EXTRA = 2

export const memoStyles = _.memoStyles(() => {
  const gridGap = (_.window.height < 720 ? SPACE.inline : SPACE.row) + GRID_GAP_EXTRA
  return {
    grid: { gap: gridGap, paddingTop: gridGap }
  }
})
