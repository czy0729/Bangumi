/*
 * @Author: czy0729
 * @Date: 2019-09-11 17:20:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { GrailDivider, GrailInput } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

/** 委托价格与股数 */
function Stepper() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { value, amount } = $.state

  return (
    <View style={styles.field}>
      <Flex>
        <Flex.Item>
          <GrailInput
            style={styles.input}
            inputStyle={styles.inputText}
            accessibilityLabel='委托价格'
            keyboardType='numeric'
            value={String(value)}
            onChangeText={$.changeValue}
          />
        </Flex.Item>
        <Touchable
          style={styles.step}
          accessibilityRole='button'
          accessibilityLabel='减少价格'
          onPress={$.stepMinus}
        >
          <View style={styles.minus} />
        </Touchable>
        <GrailDivider />
        <Touchable
          style={styles.step}
          accessibilityRole='button'
          accessibilityLabel='增加价格'
          onPress={$.stepPlus}
        >
          <View style={styles.minus} />
          <View style={styles.plus} />
        </Touchable>
      </Flex>
      <View style={styles.divider} />
      <Flex>
        <Flex.Item>
          <GrailInput
            style={styles.input}
            inputStyle={styles.inputText}
            accessibilityLabel='委托数量'
            keyboardType='numeric'
            value={String(amount)}
            onChangeText={$.changeAmount}
          />
        </Flex.Item>
        <Text style={styles.unit} type='tinygrailText' size={12} align='center'>
          股
        </Text>
      </Flex>
    </View>
  )
}

export default observer(Stepper)
