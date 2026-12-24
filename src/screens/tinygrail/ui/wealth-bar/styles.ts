/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 02:40:00
 *
 * 财富构成条样式
 */
import { StyleSheet } from 'react-native'
import { WEALTH_BAR } from './ds'

export const styles = StyleSheet.create({
  trackSvg: {
    position: 'absolute',
    left: 0,
    top: 0
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: WEALTH_BAR.height
  }
})
