/*
 * @Author: czy0729
 * @Date: 2026-12-28 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 20:00:00
 *
 * 浏览方式与条目布局缩略图
 */
import { Pressable, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { getLabelStyle, LABEL_SIZE, memoStyles } from './styles'

import type { Props } from './types'

function Preview({ kind, active }: Pick<Props, 'kind' | 'active'>) {
  const styles = memoStyles()
  const accent = active ? styles.accent : styles.muted

  if (kind === 'grid') {
    return (
      <Flex style={styles.preview} justify='between'>
        {[0, 1, 2].map(index => (
          <View key={index}>
            <View style={stl(styles.poster, index === 0 && accent)} />
            <View style={styles.caption} />
          </View>
        ))}
      </Flex>
    )
  }

  if (kind === 'list') {
    return (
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
    )
  }

  const isDay = kind === 'day'
  return (
    <Flex style={styles.preview} direction='column' justify='between' align='stretch'>
      {isDay && (
        <Flex justify='between'>
          {[0, 1, 2, 3, 4, 5, 6].map(index => (
            <View key={index} style={stl(styles.tab, index === 2 && accent)} />
          ))}
        </Flex>
      )}
      {[0, 1].map(index => (
        <View key={index}>
          {!isDay && <View style={stl(styles.date, accent)} />}
          <View style={styles.slot} />
        </View>
      ))}
    </Flex>
  )
}

function Choice({ kind, title, active, onSelect }: Props) {
  const styles = memoStyles()
  const handlePress = useStableFn(() => onSelect(kind))
  return (
    <Flex.Item style={(kind === 'day' || kind === 'grid') && _.ml.md}>
      <Pressable
        style={stl(styles.card, active && styles.selected)}
        accessibilityRole='radio'
        accessibilityLabel={title}
        accessibilityState={{ checked: active }}
        onPress={handlePress}
      >
        <Preview kind={kind} active={active} />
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
