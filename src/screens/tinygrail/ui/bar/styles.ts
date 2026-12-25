/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 *
 * 共享切面细进度条样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_LINE } from '../theme'
import { TRACK_HEIGHT } from './ds'

export const memoStyles = _.memoStyles(() => ({
  progress: { ...flexStyle({ align: 'stretch' }), height: TRACK_HEIGHT },
  rotated: { position: 'absolute' },
  slot: { flex: 1, backgroundColor: _.select(...COLOR_LINE) },
  fill: { ...flexStyle(), position: 'absolute', left: 0, top: 0 },
  body: { flex: 1, overflow: 'hidden' },
  glass: { position: 'absolute', left: 0, top: 0 }
}))
