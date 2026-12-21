/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 文字导航项
 */
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import OrbitMark from './orbit-mark'
import { memoStyles } from './styles'

import type { Props } from './types'

function Tab({ label, selected, disabled, onPress }: Props) {
  const styles = memoStyles()
  return (
    <Touchable
      style={styles.section}
      disabled={disabled}
      accessibilityRole='button'
      accessibilityState={{ selected }}
      onPress={onPress}
    >
      <Text style={!selected && styles.secondary} type='tinygrailPlain' size={15} bold={selected}>
        {label}
      </Text>
      {selected && <OrbitMark />}
    </Touchable>
  )
}

export default observer(Tab)
