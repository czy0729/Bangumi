/*
 * @Author: czy0729
 * @Date: 2026-12-29 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 22:00:00
 *
 * 风起麦田样式
 */
import { _ } from '@stores'
import { RADIUS, SPACE } from '@tinygrail/ui'

export const WHEAT = {
  sky: '#fffefa',
  light: '#fff4d5',
  straw: '#ffe7aa',
  honey: '#e9ad43',
  amber: '#c57e23'
} as const

export const styles = _.create({
  sky: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  hills: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 118 },
  sheaf: {
    position: 'absolute',
    bottom: SPACE.wide - 60,
    width: '12%',
    height: 120,
    marginLeft: '-6%'
  },
  verge: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: SPACE.wide,
    width: '100%',
    maxWidth: 600,
    height: 64,
    overflow: 'hidden'
  },
  tail: { position: 'absolute', right: -8, bottom: -52, width: 96, height: 104 },
  apple: { position: 'absolute', left: -9, top: -18, width: 18, height: 20 },
  bank: { flex: 1, marginHorizontal: RADIUS.md },
  grain: { position: 'absolute', left: -5, top: -5, width: 10, height: 6 }
})
