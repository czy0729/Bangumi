/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 */
import { StyleSheet } from 'react-native'

export const styles = StyleSheet.create({
  clouds: { position: 'absolute', top: 0, left: -16, right: -16, height: '42%' },
  cluster: { position: 'absolute', bottom: 0, height: '50%', width: '33.3333%' },
  haze: { ...StyleSheet.absoluteFill }
})
