/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { useContext } from 'react'
import { Text as RNText } from 'react-native'
import { observer } from 'mobx-react'
import { systemStore } from '@stores'
import { WEB } from '@constants'
import { LineHeightIncreaseContext } from '../text/context'
import { TEXT_STATIC_PROPS } from '../text/ds'
import { getTextStyle } from './styles'
import { formatContent } from './utils'

import type { Props } from '../text/types'

export { getTextStyle }

function TextComp({
  forwardRef,
  style,
  overrideStyle,
  type,
  size,
  lineHeight,
  lineHeightIncrease,
  align,
  bold,
  underline,
  shadow,
  shrink,
  noWrap,
  s2t = true,
  spacing = true,
  selectable = WEB,
  allowFontScaling = false,
  numberOfLines = 0,
  children,
  ...other
}: Props) {
  const increase = useContext(LineHeightIncreaseContext)
  const textStyle = getTextStyle({
    style,
    overrideStyle,
    type,
    size,
    lineHeight,
    lineHeightIncrease: lineHeightIncrease ?? increase,
    align,
    bold,
    underline,
    shadow,
    shrink,
    noWrap
  })
  const content = formatContent(
    children,
    s2t && systemStore.setting.s2t,
    spacing && systemStore.setting.spacing
  )

  return (
    <RNText
      {...TEXT_STATIC_PROPS}
      suppressHighlighting={!other.onPress && !other.onLongPress}
      ref={forwardRef}
      style={textStyle}
      selectable={selectable}
      allowFontScaling={allowFontScaling}
      numberOfLines={numberOfLines}
      {...other}
    >
      {content}
    </RNText>
  )
}

export const Text = observer(TextComp)

export default Text
