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
import { useStore } from '@stores'
import { HTMLDecode } from '@utils'
import { GrailExternalLink } from '@tinygrail/ui'
import { memoStyles } from '../styles'

import type { Ctx } from '../../../types'

function Starforce() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  return (
    <View style={styles.links}>
      {!!($.subjectName && $.subjectHref) && (
        <GrailExternalLink
          style={styles.link}
          navigation={navigation}
          href={$.subjectHref}
          title={HTMLDecode($.subjectName)}
        />
      )}
      {!!$.subjectCast && (
        <GrailExternalLink
          style={styles.link}
          navigation={navigation}
          href={$.subjectCast.href}
          title={`CV · ${HTMLDecode($.subjectCast.name)}`}
        />
      )}
    </View>
  )
}

export default observer(Starforce)
