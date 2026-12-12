/*
 * @Author: czy0729
 * @Date: 2026-12-12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12
 *
 * 第三方标签项, 稳定 onPress 引用
 */
import { memo, useCallback } from 'react'
import { View } from 'react-native'
import { Text, Touchable } from '@components'

import type { Props } from './types'

function Item({ tag, style, onPress: onPressProp }: Props) {
  const handlePress = useCallback(() => {
    onPressProp(tag)
  }, [onPressProp, tag])

  return (
    <Touchable animate scale={0.9} onPress={handlePress}>
      <View style={style}>
        <Text size={13} bold>
          {tag}
        </Text>
      </View>
    </Touchable>
  )
}

export default memo(Item)
