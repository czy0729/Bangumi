/*
 * @Author: czy0729
 * @Date: 2026-12-27 14:31:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 圣殿精炼等级与光效图层
 */
import { StyleSheet } from 'react-native'
import { flexStyle } from '@components'
import { _ } from '@stores'
import { heroStyles } from '../surface'

export const memoStyles = _.memoStyles(() => {
  const compact = _.window.height < 520
  const width = compact ? 160 : 224
  const height = compact ? 100 : 140
  return {
    stage: { ...flexStyle({ justify: 'center' }), width, height },
    layer: StyleSheet.absoluteFill,
    crown: { position: 'absolute', width, height, top: Math.floor(-height * 0.3), left: 0 },
    level: { ...heroStyles().gold, maxWidth: '54%', marginTop: compact ? 14 : 20 }
  }
})
