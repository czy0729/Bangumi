/*
 * @Author: czy0729
 * @Date: 2024-03-07 06:19:47
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 关联作品与声优
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { useStore } from '@stores'
import { appNavigate, HTMLDecode } from '@utils'
import { memoStyles } from '../styles'

import type { Ctx } from '../../../types'

function Starforce() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  return (
    <View style={styles.links}>
      {!!($.subjectName && $.subjectHref) && (
        <Touchable style={styles.link} onPress={() => appNavigate($.subjectHref, navigation)}>
          <Text style={styles.silver} size={12} numberOfLines={1} underline>
            {HTMLDecode($.subjectName)}
          </Text>
        </Touchable>
      )}
      {!!$.subjectCast && (
        <Touchable
          style={styles.link}
          disabled={!$.subjectCast.href}
          onPress={() => {
            if ($.subjectCast.href) appNavigate($.subjectCast.href, navigation)
          }}
        >
          <Text style={styles.silver} size={12} numberOfLines={1} underline={!!$.subjectCast.href}>
            CV · {HTMLDecode($.subjectCast.name)}
          </Text>
        </Touchable>
      )}
    </View>
  )
}

export default observer(Starforce)