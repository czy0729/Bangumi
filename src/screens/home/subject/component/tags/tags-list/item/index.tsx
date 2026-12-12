/*
 * @Author: czy0729
 * @Date: 2026-12-12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 20:20:32
 *
 * 标签列表项, 稳定 onPress 引用
 */
import { memo, useCallback } from 'react'
import { Flex, Text, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import Typerank from '../../typerank'

import type { Props } from './types'

function Item({
  name,
  count,
  meta,
  isSelected,
  showTyperank,
  loaded,
  style,
  selectedStyle,
  metaStyle,
  onNavigate
}: Props) {
  const handlePress = useCallback(() => {
    onNavigate(name, showTyperank)
  }, [onNavigate, name, showTyperank])

  return (
    <Touchable animate scale={0.9} onPress={handlePress}>
      <Flex style={stl(style, isSelected && selectedStyle, meta && metaStyle)}>
        <Text type={_.select('desc', isSelected ? 'main' : 'desc')} size={13} bold>
          {name}
        </Text>
        {showTyperank ? (
          loaded && <Typerank tag={name} />
        ) : (
          <Text type={_.select('sub', isSelected ? 'main' : 'sub')} size={12} lineHeight={13} bold>
            {` ${count}`}
          </Text>
        )}
      </Flex>
    </Touchable>
  )
}

export default memo(Item)
