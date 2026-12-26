/*
 * @Author: czy0729
 * @Date: 2026-12-26 23:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 23:20:00
 *
 * 道具规则分区
 */
import { ScrollView, View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { ITEMS_NOTIFY } from '../ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function Rules({ title }: Props) {
  const styles = memoStyles()
  const notify = title ? ITEMS_NOTIFY[title as keyof typeof ITEMS_NOTIFY] : undefined
  if (!notify) return null

  const highlightLines = notify.message.filter(
    line => line.startsWith('效果') || line.startsWith('消耗')
  )
  const bodyLines = notify.message.filter(
    line => line.trim() && !line.startsWith('效果') && !line.startsWith('消耗')
  )

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title} size={16} lineHeight={22} bold>
            {title} · 规则说明
          </Text>
        </View>
        {!!highlightLines.length && (
          <View style={styles.highlight}>
            {highlightLines.map(line => (
              <Text key={line} style={styles.text} size={13} lineHeight={20} bold>
                {line}
              </Text>
            ))}
          </View>
        )}
        <View style={styles.body}>
          {bodyLines.map(line => (
            <Text key={line} style={styles.text} size={13} lineHeight={21}>
              {line}
            </Text>
          ))}
        </View>
      </View>
    </ScrollView>
  )
}

export default observer(Rules)
