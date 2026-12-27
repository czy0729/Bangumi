/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 经典烟花背景与尾焰定位
 */
import { StyleSheet } from 'react-native'

export const styles = StyleSheet.create({
  sky: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#060c20'
  },
  layer: {
    position: 'absolute'
  },
  trail: {
    position: 'absolute',
    width: 36,
    height: 128,
    marginLeft: -18,
    marginTop: -18
  }
})
