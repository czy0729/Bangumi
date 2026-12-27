/*
 * @Author: czy0729
 * @Date: 2024-07-28 04:24:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 标签选择区 (常用 / 我的 两个来源, 标签按钮见 item/)
 */
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { ActivityIndicator, Flex, ScrollView, Text, Touchable } from '@components'
import { _, subjectStore, userStore } from '@stores'
import { stl } from '@utils'
import { WEB } from '@constants'
import { useTagSource } from './hooks'
import TagItem from './item'
import TagScroll from './scroll'
import { memoStyles } from './styles'

import type { Props, TagEntry } from './types'

function Tags({
  subjectId,
  tags,
  type,
  fetching,
  showTags,
  showUserTags,
  onFetchTags,
  onToggleTag,
  onToggleTagsRecent,
  onToggleTagsUser
}: Props) {
  const { user, fadeStyle } = useTagSource(showUserTags)
  if (fetching) {
    return (
      <View style={_.ml.xs}>
        <ActivityIndicator />
      </View>
    )
  }

  const styles = memoStyles()
  const subject = showTags ? subjectStore.subjectFormHTML(subjectId) : undefined

  if (!subject?._loaded) {
    return (
      <Touchable style={styles.touch} onPress={onFetchTags}>
        <Text size={13} underline>
          获取标注
        </Text>
      </Touchable>
    )
  }

  const selected = new Set(tags.split(' '))
  const list: TagEntry[] = user
    ? (userStore.tags(type) as { list: string[] }).list.map(name => ({ name }))
    : subject.tags.filter(item => !String(item.count).includes('更多'))
  const content = (
    <Flex wrap='wrap'>
      {list.map(item => (
        <TagItem
          key={item.name}
          name={item.name}
          count={item.count}
          isSelected={selected.has(item.name)}
          onToggle={onToggleTag}
        />
      ))}
    </Flex>
  )

  return (
    <View style={styles.list}>
      <Flex style={styles.title}>
        <Touchable onPress={onToggleTagsRecent}>
          <Text style={showUserTags && styles.opacity} type='sub' size={12} bold>
            常用
          </Text>
        </Touchable>
        <View style={styles.split} />
        <Touchable onPress={onToggleTagsUser}>
          <Text style={!showUserTags && styles.opacity} type='sub' size={12} bold>
            我的
          </Text>
        </Touchable>
      </Flex>

      {WEB ? (
        <ScrollView style={styles.wrap}>{content}</ScrollView>
      ) : (
        <Animated.View style={stl(styles.wrap, fadeStyle)}>
          <TagScroll key={user ? 'user' : 'recent'}>{content}</TagScroll>
        </Animated.View>
      )}
    </View>
  )
}

export default observer(Tags)
