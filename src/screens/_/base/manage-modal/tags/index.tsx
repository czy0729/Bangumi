/*
 * @Author: czy0729
 * @Date: 2024-07-28 04:24:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 06:30:00
 *
 * 标签选择区 (常用 / 我的 两个来源, 标签按钮见 item/)
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ActivityIndicator, Flex, ScrollView, Text, Touchable } from '@components'
import { _, subjectStore, userStore } from '@stores'
import TagItem from './item'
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
  const list: TagEntry[] = showUserTags
    ? (userStore.tags(type) as { list: string[] }).list.map(name => ({ name }))
    : subject.tags.filter(item => !String(item.count).includes('更多'))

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

      <ScrollView style={styles.wrap}>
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
      </ScrollView>
    </View>
  )
}

export default observer(Tags)
