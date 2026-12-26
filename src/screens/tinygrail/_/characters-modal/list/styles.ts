/*
 * @Author: czy0729
 * @Date: 2022-11-11 07:00:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 01:10:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'
import { GRID_GAP, GRID_SELECTION_EXTEND } from '../ds'

export const styles = _.create({
  wrap: {
    flex: 1
  },
  list: {
    flex: 1
  },
  row: {
    ...flexStyle({ align: 'start' }),
    gap: GRID_GAP,
    marginBottom: GRID_GAP
  },
  contentContainer: {
    paddingBottom: SPACE.block
  },
  gridContentContainer: {
    paddingTop: GRID_SELECTION_EXTEND,
    paddingHorizontal: GRID_SELECTION_EXTEND
  },
  maskTop: { position: 'absolute', top: 0, left: 0, right: 0 },
  maskBottom: { position: 'absolute', bottom: 0, left: 0, right: 0 }
})
