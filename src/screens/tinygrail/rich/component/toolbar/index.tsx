/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 03:35:00
 *
 * 番市首富工具栏
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { GrailBadge, GrailChip } from '@tinygrail/ui'
import { BOARD_TITLES } from '../../ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function Toolbar({ tabKey, onRules }: Props) {
  const styles = memoStyles()

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <View style={styles.title}>
          <Text style={styles.titleText} size={16} lineHeight={22} bold>
            {BOARD_TITLES[tabKey] || BOARD_TITLES.assets}
          </Text>
          <GrailBadge>TOP 100</GrailBadge>
        </View>
        <GrailChip title='规则' icon='md-info-outline' onPress={onRules} />
      </View>
    </View>
  )
}

export default observer(Toolbar)
