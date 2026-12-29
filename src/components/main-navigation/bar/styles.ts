/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { _ } from '@stores'

export const styles = _.create({
  host: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'flex-end',
    alignItems: 'center'
  },
  clip: { overflow: 'hidden' },
  strip: { flexDirection: 'row' },
  rail: { position: 'absolute', left: 0, right: 0, top: 0, direction: 'ltr' },
  reserve: { flexShrink: 0 },
  cell: { alignItems: 'center', justifyContent: 'center' },
  horizontal: { flexDirection: 'row', gap: 6 },
  frame: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  stacked: { position: 'absolute', top: 5 },
  label: { position: 'absolute', top: 35 },
  caption: { position: 'absolute', top: 48, left: 4, right: 4, alignItems: 'center' },
  measure: { position: 'absolute', left: 4, right: 4, top: 0, opacity: 0, alignItems: 'center' },
  pill: { position: 'absolute', height: 30, borderRadius: 15, top: 2 },
  wide: { height: 40, borderRadius: 20, top: 4 },
  single: { top: 9 },
  edge: { position: 'absolute', top: 17, width: 2, height: 14, borderRadius: 1 }
})
