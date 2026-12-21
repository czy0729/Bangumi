/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 可展开的次要信息区
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { memoStyles } from './styles'

import type { Props } from './types'

function Details({ title, children }: Props) {
  const [open, setOpen] = useState(false)
  const styles = memoStyles()
  return (
    <View>
      <Touchable
        style={styles.details}
        accessibilityRole='button'
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(value => !value)}
      >
        <Text style={styles.secondary} size={12} lineHeight={18} bold>
          {title}
        </Text>
        <Iconfont
          name={open ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
          color={styles.secondary.color}
          size={16}
        />
      </Touchable>
      {open && (
        <>
          <View style={styles.rule} />
          {children}
        </>
      )}
    </View>
  )
}

export default observer(Details)
