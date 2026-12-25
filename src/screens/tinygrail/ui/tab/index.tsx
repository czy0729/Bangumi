/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 文字导航项
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { stl } from '@utils'
import OrbitMark from './orbit-mark'
import { memoStyles } from './styles'

import type { Props } from './types'

function Tab({
  label,
  count,
  style,
  labelSize,
  selected,
  showIndicator = true,
  disabled,
  onPress
}: Props) {
  const styles = memoStyles()
  return (
    <Touchable
      style={stl(styles.section, style)}
      disabled={disabled}
      accessibilityRole='button'
      accessibilityState={{ selected }}
      onPress={onPress}
    >
      <Flex style={styles.labelWrap} justify='center'>
        <Text
          style={!selected && styles.secondary}
          type='tinygrailPlain'
          size={labelSize ?? 15}
          bold={selected}
          numberOfLines={1}
          adjustsFontSizeToFit={!!labelSize}
        >
          {label}
        </Text>
        {!!count && (
          <Text type='tinygrailText' size={11} bold lineHeight={13}>
            {' '}
            {count}{' '}
          </Text>
        )}
      </Flex>
      <View style={styles.markSlot}>{showIndicator && selected && <OrbitMark />}</View>
    </Touchable>
  )
}

export default observer(Tab)
