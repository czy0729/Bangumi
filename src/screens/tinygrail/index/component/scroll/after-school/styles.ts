/*
 * @Author: czy0729
 * @Date: 2026-12-30 03:16:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 放课之后的窗景与课桌布局
 */
import { StyleSheet } from 'react-native'
import { SPACE } from '@tinygrail/ui'

export const styles = StyleSheet.create({
  window: { ...StyleSheet.absoluteFill, bottom: SPACE.wide + 42 },
  bell: { position: 'absolute', top: 0, left: '17%', width: 48, height: 212 },
  desk: { position: 'absolute', bottom: 0, width: '100%', height: SPACE.wide + 66 },
  objects: { position: 'absolute', bottom: SPACE.wide, left: '2%', width: 148, height: 66 },
  photo: { position: 'absolute', top: 24, left: 73, width: 47, height: 39 },
  cord: { ...StyleSheet.absoluteFill }
})
