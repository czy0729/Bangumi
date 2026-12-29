/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:30:00
 *
 * 晴空风车样式
 */
import { _ } from '@stores'

export const WINDMILL = {
  accent: '#226773',
  sky: '#abdff9',
  horizon: '#f6fcf1',
  white: '#ffffff',
  shade: '#d9eaf1',
  slate: '#53869a',
  sun: '#ffd482',
  ridge: '#a2d6bf',
  meadow: '#cce69c',
  grass: '#88c9a1',
  stem: '#498765'
} as const

export const styles = _.create({
  sky: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  clouds: { position: 'absolute', top: '15%', left: -24, right: -24, height: '42%' },
  hills: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 190 },
  near: {
    position: 'absolute',
    left: '12%',
    marginLeft: -54,
    bottom: 122,
    width: 108,
    height: 127
  },
  far: {
    position: 'absolute',
    right: '13%',
    marginRight: -29,
    bottom: 143,
    width: 58,
    height: 68,
    opacity: 0.76
  },
  sails: { position: 'absolute', top: 0, width: '100%', aspectRatio: 1 }
})
