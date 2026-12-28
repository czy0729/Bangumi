/*
 * @Author: czy0729
 * @Date: 2026-12-28 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 22:00:00
 *
 * 条目布局缩略图
 */
import { Pressable, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { TEXT_MENU_GRID, TEXT_MENU_LIST } from '@constants'
import { getLabelStyle, LABEL_SIZE, memoStyles } from './styles'

import type { Props } from './types'

function Choice({ $, list, active }: Props) {
  const styles = memoStyles()
  const accent = active ? styles.accent : styles.muted
  const title = list ? TEXT_MENU_LIST : TEXT_MENU_GRID
  const handlePress = useStableFn(() => $.setOption('list', list))

  return (
    <Flex.Item style={!list && _.ml.md}>
      <Pressable
        style={stl(styles.card, active && styles.selected)}
        accessibilityRole='radio'
        accessibilityLabel={title}
        accessibilityState={{ checked: active }}
        onPress={handlePress}
      >
        {list ? (
          <Flex style={styles.preview} direction='column' justify='between' align='stretch'>
            {[0, 1].map(index => (
              <Flex key={index}>
                <View style={stl(styles.cover, index === 0 && accent)} />
                <Flex.Item>
                  <View style={styles.line} />
                  <View style={styles.subtitle} />
                </Flex.Item>
              </Flex>
            ))}
          </Flex>
        ) : (
          <Flex style={styles.preview} justify='between'>
            {[0, 1, 2].map(index => (
              <View key={index}>
                <View style={stl(styles.poster, index === 0 && accent)} />
                <View style={styles.caption} />
              </View>
            ))}
          </Flex>
        )}
        <Text
          style={getLabelStyle()}
          type={active ? 'main' : 'desc'}
          size={LABEL_SIZE}
          bold={active}
          align='center'
        >
          {title}
        </Text>
        {active && <Iconfont style={styles.check} name='md-check' size={16} color={_.colorMain} />}
      </Pressable>
    </Flex.Item>
  )
}

export default observer(Choice)
