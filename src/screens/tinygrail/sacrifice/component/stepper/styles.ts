/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:35:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 单价步进触控区
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_LINE, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const plusWidth = 2
  const plusHeight = 14
  return {
    wrap: { ...flexStyle(), overflow: 'hidden' },
    fill: { flex: 1 },
    input: {
      height: CONTROL.field,
      paddingHorizontal: SPACE.block,
      fontSize: 16,
      color: _.colorTinygrailPlain,
      backgroundColor: 'transparent',
      borderRadius: 0,
      borderWidth: 0
    },
    step: {
      ...flexStyle({ direction: 'column', justify: 'center' }),
      width: CONTROL.touch,
      height: CONTROL.field
    },
    split: { width: _.hairlineWidth, height: 20, backgroundColor: _.select(...COLOR_LINE) },
    minus: { width: 14, height: 2, backgroundColor: _.colorTinygrailPlain },
    plus: {
      position: 'absolute',
      top: (CONTROL.field - plusHeight) / 2,
      left: (CONTROL.touch - plusWidth) / 2,
      width: plusWidth,
      height: plusHeight,
      backgroundColor: _.colorTinygrailPlain
    }
  }
})
