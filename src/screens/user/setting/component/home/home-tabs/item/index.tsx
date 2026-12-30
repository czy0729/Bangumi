/*
 * @Author: czy0729
 * @Date: 2024-07-10 10:55:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import React from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Touchable } from '@components'
import { SettingText } from '@_'
import { memoStyles } from './styles'

import type { Props } from './types'

function Item<T = string>({ filter, label, value, show, onPress }: Props<T>) {
  const styles = memoStyles()

  return (
    <Flex.Item>
      <Touchable animate onPress={() => onPress(value)}>
        <Flex style={styles.tab} justify='center' direction='column'>
          <SettingText
            role='chip'
            tone={show ? undefined : 'disabled'}
            align='center'
            filter={filter}
          >
            {label}
          </SettingText>
        </Flex>
        {!show && <View style={styles.disabledLine} />}
      </Touchable>
    </Flex.Item>
  )
}

export default observer(Item) as <T>(props: Props<T>) => React.JSX.Element
