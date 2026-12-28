/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 加载方式与条目布局缩略图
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

  const color = active ? _.colorMain : _.colorDesc
  return (
    <Flex style={styles.preview} direction='column' justify='between' align='stretch'>
      <View style={styles.entry} />
      <View style={styles.entry} />
      {kind === 'pagination' ? (
        <Flex justify='center'>
          <Iconfont name='md-navigate-before' size={14} color={color} />
          <View style={stl(styles.page, accent)} />
          <Iconfont name='md-navigate-next' size={14} color={color} />
        </Flex>
      ) : (
        <Flex justify='center'>
          <Iconfont name='md-keyboard-arrow-down' size={14} color={color} />
        </Flex>
      )}
    </Flex>
  )
}

function Choice({ kind, title, active, onSelect }: Props) {
  const styles = memoStyles()
  const handlePress = useStableFn(() => onSelect(kind))
  return (
    <Flex.Item style={(kind === 'continuous' || kind === 'grid') && _.ml.md}>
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
