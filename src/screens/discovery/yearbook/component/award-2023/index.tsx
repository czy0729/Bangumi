/*
 * @Author: czy0729
 * @Date: 2024-02-11 03:50:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { Popover } from '@_'
import { _ } from '@stores'
import { stl } from '@utils'
import { AWARD_MENU_DATA, getAwardUri } from '../../ds'
import { useAwardMenu } from '../../hooks'
import { memoStyles } from './styles'

import type { AwardCardProps } from '../types'

function Award2023({ width, height }: AwardCardProps) {
  const styles = memoStyles()
  const { handleSelect } = useAwardMenu(getAwardUri(2023))

  return (
    <View
      style={stl(styles.container, {
        height: height || styles.container.height,
        marginRight: height ? 0 : styles.container.marginRight
      })}
    >
      <Popover data={AWARD_MENU_DATA} onSelect={handleSelect}>
        <View
          style={stl(styles.body, {
            width: width || styles.body.width,
            height: height || styles.body.height
          })}
        >
          <View style={styles.header}>
            {!_.isDark && <View style={styles.line} />}
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.close}>
              <View style={styles.closeMain} />
            </View>
            <Flex style={styles.title} justify='center'>
              <Text type='title' size={12} bold>
                BGM.TV
              </Text>
            </Flex>
          </View>
          <Flex style={styles.content} direction='column' justify='center'>
            <Text type='title' size={21} bold>
              bOS 23
            </Text>
            <Text style={_.mt.xs} size={13} type='title' bold>
              YEAR IN REVIEW 2023
            </Text>
          </Flex>
        </View>
      </Popover>
    </View>
  )
}

export default observer(Award2023)
