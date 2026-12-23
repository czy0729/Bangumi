/*
 * @Author: czy0729
 * @Date: 2024-03-08 05:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 固定资产摘要与圣殿筛选
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { HTML_SINGLE_DOC } from '@constants'
import { GrailChip, GrailSort, ICON } from '@tinygrail/ui'
import { TEMPLES_SORT_DS } from '../../../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Head() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { unique, templesSort } = $.state
  return (
    <View style={styles.bar}>
      <GrailChip
        title={unique ? '已去重' : '去重'}
        icon={unique ? 'md-check' : 'md-radio-button-off'}
        active={unique}
        onPress={$.toggleUnique}
        accessibilityRole='switch'
        accessibilityLabel='隐藏重复封面'
        accessibilityState={{ checked: unique }}
      />
      <View style={styles.actions}>
        <GrailSort data={TEMPLES_SORT_DS} value={templesSort} onSelect={$.selectTemplesSort} />
        <GrailChip
          title='设置塔图'
          suffixIcon='md-info-outline'
          suffixIconSize={ICON.xs}
          onPress={() => {
            navigation.push('WebBrowser', {
              url: HTML_SINGLE_DOC('acauisbz0gn28vpg'),
              title: '设置角色塔图'
            })
          }}
        />
      </View>
    </View>
  )
}

export default observer(Head)
