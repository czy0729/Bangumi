/*
 * @Author: czy0729
 * @Date: 2023-04-19 09:04:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 05:45:43
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { userStore, useStore } from '@stores'
import { stl } from '@utils'
import { t } from '@utils/fetch'
import { isSensitiveTag } from '@utils/subject/sensitive-tag'
import Item from './item'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Block({ path, tags }: Props) {
  const { $, navigation } = useStore<Ctx>()

  /**
   * 敏感标签: isExtremeLimit 用户渲染时返回 null (四个第三方标签块统一生效)
   *  - 全部命中时整块不渲染 (含「第三方标签」标题)
   */
  const isLimited = userStore.isExtremeLimit
  const visibleTags = isLimited
    ? (tags || []).filter(item => {
        const tag = typeof item === 'string' ? item : item.value
        return !isSensitiveTag(tag)
      })
    : tags

  const handlePress = useCallback(
    (value: string) => {
      // Anime / Game / Manga / Wenku 四个路由的 push 签名一致, 收窄到其中之一以通过类型检查
      navigation.push(path as 'Anime', {
        _tags: [value]
      })

      t('条目.跳转', {
        to: path,
        from: '标签',
        subjectId: $.subjectId
      })
    },
    [navigation, path, $.subjectId]
  )

  if (!visibleTags?.length) return null

  const styles = memoStyles()

  return (
    <>
      <Flex style={stl(styles.item, styles.disabled)}>
        <Text size={13} type='sub'>
          第三方标签
        </Text>
      </Flex>

      {visibleTags.map(item => {
        const { tag, pressable } =
          typeof item === 'string'
            ? { tag: item, pressable: true }
            : { tag: item.value, pressable: item.pressable }

        return pressable ? (
          <Item key={tag} tag={tag} style={styles.item} onPress={handlePress} />
        ) : (
          <View key={tag} style={stl(styles.item, styles.disabled)}>
            <Text size={13} bold>
              {tag}
            </Text>
          </View>
        )
      })}
    </>
  )
}

export default observer(Block)
