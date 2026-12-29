/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { StyleSheet } from 'react-native'
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => {
  const borderColor = _.select('#E6E3E7', _.deep('#353338', '#444147'))
  const backgroundColor = _.select('#F3F3F6', _.deep('#1C1C1F', '#343338'))
  const color = _.select('#A82C4C', '#FFABB7')
  return {
    header: {
      position: 'absolute',
      zIndex: 1,
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: _.select('#FFFFFF', _.deep('#000000', '#242424')),
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor
    },
    category: { width: 20, height: 3, bottom: 4, borderRadius: 1.5, backgroundColor: color },
    group: { backgroundColor },
    dot: {
      position: 'absolute',
      top: 9,
      right: 9,
      zIndex: 1,
      width: 10,
      height: 10,
      borderRadius: 5,
      borderWidth: 1,
      borderColor: backgroundColor,
      backgroundColor: '#B42347'
    },
    shell: {
      backgroundColor: _.select('#FFFFFF', _.deep('#171619', '#29272A')),
      elevation: _.select(4, _.deep(0, 2))
    },
    border: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      borderColor,
      borderWidth: StyleSheet.hairlineWidth
    },
    selected: { backgroundColor: _.select('#FFE5EA', _.deep('#48232D', '#512D37')) },
    active: { color },
    inactive: { color: _.select('#62636B', '#C2BFC5') },
    title: { color: _.select('#222127', _.deep('#F3F1F5', '#ECEAEE')) },
    press: {
      backgroundColor: _.select(
        'rgba(34,33,39,0.08)',
        _.deep('rgba(255,255,255,0.12)', 'rgba(255,255,255,0.10)')
      )
    },
    focus: {
      position: 'absolute',
      top: 2,
      left: 2,
      right: 2,
      bottom: 2,
      borderWidth: 2,
      borderColor: color,
      borderRadius: 14
    }
  }
})
