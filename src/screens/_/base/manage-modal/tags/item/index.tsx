/*
 * @Author: czy0729
 * @Date: 2026-12-13 06:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 16:00:00
 *
 * 标签按钮，仅点击后挂载过渡层
 */
import { useState } from 'react'
import { Pressable } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { _ } from '@stores'
import { isAnimationDisabled, stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { WEB } from '@constants'
import Motion from './motion'
import { memoStyles } from './styles'

import type { Props } from './types'

function TagItem({ name, count, isSelected, onToggle }: Props) {
  const styles = memoStyles()
  const [previous, setPrevious] = useState<boolean | null>(null)
  const handlePress = useStableFn(() => {
    onToggle(name)
    if (!WEB && !isAnimationDisabled()) setPrevious(isSelected)
  })
  const handleEnd = useStableFn(() => setPrevious(null))

  const accent = _.select<'primary' | 'main' | null>(WEB ? null : 'primary', 'main')
  const renderTag = (selected: boolean) => (
    <Flex style={stl(styles.tag, selected && styles.selected)}>
      <Text type={selected && accent ? accent : 'desc'} size={12} bold s2t={false}>
        {name}
      </Text>
      {!!count && (
        <Text style={_.ml.xs} type={selected && accent ? accent : 'sub'} size={11}>
          {count}
        </Text>
      )}
    </Flex>
  )

  if (WEB) {
    return (
      <Touchable style={styles.touchTag} onPress={handlePress}>
        {renderTag(isSelected)}
      </Touchable>
    )
  }

  return (
    <Pressable
      style={styles.touchTag}
      accessibilityRole='checkbox'
      accessibilityState={{ checked: isSelected }}
      onPress={handlePress}
    >
      {renderTag(isSelected)}
      {previous !== null && previous !== isSelected && (
        <Motion key={Number(previous)} onEnd={handleEnd}>
          {renderTag(previous)}
        </Motion>
      )}
    </Pressable>
  )
}

export default observer(TagItem)
