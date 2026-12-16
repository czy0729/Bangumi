/*
 * @Author: czy0729
 * @Date: 2024-02-11 03:50:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-21 20:32:25
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { Popover } from '@_'
import { _ } from '@stores'
import { open, stl } from '@utils'
import { useNavigation, useStableFn } from '@utils/hooks'
import { HOST } from '@constants'
import { TEXT_MENU_ENTER, TEXT_MENU_EXTERNAL_BROWSER } from '@constants/text'
import { memoStyles } from './styles'

import type { Props } from './types'

/** 菜单项 */
const DATA = [TEXT_MENU_ENTER, TEXT_MENU_EXTERNAL_BROWSER] as const

/** 年鉴地址 */
const URI = `${HOST}/award/2023`

function Award2023({ width, height }: Props) {
  const navigation = useNavigation()

  const styles = memoStyles()

  const handleSelect = useStableFn((title?: string) => {
    if (title === TEXT_MENU_ENTER) {
      navigation.push('Award', { uri: URI })
      return
    }
    if (title === TEXT_MENU_EXTERNAL_BROWSER) {
      open(URI)
    }
  })

  return (
    <View
      style={stl(styles.container, {
        height: height || styles.container.height,
        marginRight: height ? 0 : styles.container.marginRight
      })}
    >
      <Popover data={DATA} onSelect={handleSelect}>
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
