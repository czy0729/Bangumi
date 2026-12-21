/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 经营板块标题
 */
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { useStableFn } from '@utils/hooks'
import { memoStyles } from './styles'

import type { Props } from './types'

function ToolHeader({ title, summary, expanded, onPress }: Props) {
  const styles = memoStyles()
  const handlePress = useStableFn(() => onPress(title))
  return (
    <Touchable
      style={styles.tool}
      accessibilityRole='button'
      accessibilityState={{ expanded }}
      onPress={handlePress}
    >
      <Text type='tinygrailPlain' size={16} lineHeight={22} bold>
        {title}
      </Text>
      <Text
        style={styles.summary}
        size={12}
        lineHeight={18}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {summary}
      </Text>
      <Iconfont
        name={expanded ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
        color={styles.secondary.color}
        size={18}
      />
    </Touchable>
  )
}

export default observer(ToolHeader)
