/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 18:00:00
 *
 * 加载方式与条目布局缩略图
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { memoStyles } from './styles'

import type { ItemSettingBlockItemProps } from './types'

function Preview({ preview }: Required<Pick<ItemSettingBlockItemProps, 'preview'>>) {
  if (typeof preview !== 'string') return preview
  const styles = memoStyles()

  if (preview === 'grid') {
    return (
      <Flex style={styles.preview} justify='between'>
        {[0, 1, 2].map(index => (
          <View key={index}>
            <View style={stl(styles.poster, index === 0 && styles.muted)} />
            <View style={styles.caption} />
          </View>
        ))}
      </Flex>
    )
  }

  if (preview === 'list') {
    return (
      <Flex style={styles.preview} direction='column' justify='between' align='stretch'>
        {[0, 1].map(index => (
          <Flex key={index}>
            <View style={stl(styles.cover, index === 0 && styles.muted)} />
            <Flex.Item>
              <View style={styles.line} />
              <View style={styles.subtitle} />
            </Flex.Item>
          </Flex>
        ))}
      </Flex>
    )
  }

  return (
    <Flex style={styles.preview} direction='column' justify='between' align='stretch'>
      <View style={styles.entry} />
      <View style={styles.entry} />
      <Flex justify='center'>
        {preview === 'pagination' ? (
          <>
            <Iconfont name='md-navigate-before' size={14} color={_.colorDesc} />
            <View style={styles.page} />
            <Iconfont name='md-navigate-next' size={14} color={_.colorDesc} />
          </>
        ) : (
          <Iconfont name='md-keyboard-arrow-down' size={14} color={_.colorDesc} />
        )}
      </Flex>
    </Flex>
  )
}

export default observer(Preview)
