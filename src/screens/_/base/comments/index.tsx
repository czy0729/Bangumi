/*
 * @Author: czy0729
 * @Date: 2025-01-24 05:45:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import { observer } from 'mobx-react'
import { Expand, Text } from '@components'
import { getVisualLength, sliceByVisualLength, stl } from '@utils'
import { useComments } from './hooks'

import type { Props as CommentsProps } from './types'

export const Comments = observer(
  ({ style, numberOfLines, size: fixedSize, selectable, value, maxLength = 0 }: CommentsProps) => {
    const {
      lines,
      isReady,
      processedValue,
      handlePress,
      handleTextLayout,
      handleLongPress,
      size,
      textStyle
    } = useComments(value, numberOfLines, style, fixedSize)

    // maxLength 模式：超过视觉长度时用 Expand 包裹
    if (maxLength > 0 && getVisualLength(processedValue) > maxLength) {
      return (
        <Expand
          collapsedChildren={
            <Text style={textStyle} size={size} lineHeight={16} selectable={selectable}>
              {sliceByVisualLength(processedValue, maxLength)}
            </Text>
          }
        >
          <Text
            style={textStyle}
            size={size}
            lineHeight={16}
            selectable={selectable}
            onLongPress={handleLongPress}
          >
            {processedValue}
          </Text>
        </Expand>
      )
    }

    return (
      <Text
        style={stl(textStyle, !isReady && { opacity: 0 })}
        size={size}
        lineHeight={16}
        numberOfLines={lines}
        selectable={selectable}
        onTextLayout={handleTextLayout}
        onPress={handlePress}
        onLongPress={handleLongPress}
      >
        {processedValue}
      </Text>
    )
  }
)

export default Comments
