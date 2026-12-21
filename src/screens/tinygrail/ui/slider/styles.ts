/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 宝石滑条样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'

export const memoStyles = _.memoStyles(() => ({
  root: { ...flexStyle({ direction: 'column', justify: 'center', align: 'stretch' }), height: 44, width: '100%' },
  control: { height: 44, width: '100%', opacity: 0.02 },
  art: { position: 'absolute', left: 0, top: 0 },
  rail: { backgroundColor: _.select('#e1e7f0', '#30405a') },
  tick: { color: _.select('#98a8c0', '#7084a2') },
  gemRim: { color: _.select('#b58a48', '#ffe6ad') },
  gemStroke: { color: '#fff5db' },
  gemLight: { color: '#ffffff' },
  gemShade: { color: '#132040' },
  gemSparkle: { color: '#fffaf0' }
}))
