/*
 * @Author: czy0729
 * @Date: 2026-12-13 06:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 06:30:00
 *
 * 单个标签按钮 (选中态变化才重渲染, 点击回调按 name 缓存)
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function TagItem({ name, count, isSelected, onToggle }: Props) {
  const styles = memoStyles()

  const handlePress = useCallback(() => onToggle(name), [onToggle, name])

  return (
    <Touchable style={styles.touchTag} onPress={handlePress}>
      <Flex style={stl(styles.tag, isSelected && styles.selected)}>
        <Text type={_.select('desc', isSelected ? 'main' : 'desc')} size={12} bold s2t={false}>
          {name}
        </Text>
        {!!count && (
          <Text style={_.ml.xs} type={_.select('sub', isSelected ? 'main' : 'sub')} size={11}>
            {count}
          </Text>
        )}
      </Flex>
    </Touchable>
  )
}

export default observer(TagItem)
