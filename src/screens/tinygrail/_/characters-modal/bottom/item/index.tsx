/*
 * @Author: czy0729
 * @Date: 2020-07-03 15:08:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 06:05:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { CONTROL, GrailAvatar, Level } from '@tinygrail/ui'
import TinygrailStatus from '../../../status'
import { memoStyles } from './styles'

import type { Props } from './types'

function Item({ id = 0, src, name, level, change, type, onPress }: Props) {
  const styles = memoStyles()

  return (
    <View style={styles.root}>
      <Touchable style={styles.main} onPress={onPress}>
        <GrailAvatar icon={src} size={CONTROL.touch} name={name} />
        <View style={styles.text}>
          <View style={styles.nameLine}>
            <Level value={level} size={10} lineHeight={14} />
            <Text style={styles.name} size={11} lineHeight={15} bold numberOfLines={1}>
              {name}
            </Text>
          </View>
          <View style={styles.changeLine}>
            <Text type={type} size={10} lineHeight={14} bold>
              {change}
            </Text>
          </View>
        </View>
      </Touchable>
      {!!id && <TinygrailStatus style={styles.status} id={id} showMenu gems />}
    </View>
  )
}

export default observer(Item)
