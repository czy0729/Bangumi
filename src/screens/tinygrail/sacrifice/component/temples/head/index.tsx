/*
 * @Author: czy0729
 * @Date: 2024-03-08 05:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 固定资产摘要与圣殿筛选
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { stl } from '@utils'
import { HTML_SINGLE_DOC } from '@constants'
import { GrailSort } from '@tinygrail/ui'
import { TEMPLES_SORT_DS } from '../../../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Head() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const { unique, templesSort } = $.state
  return (
    <View style={styles.bar}>
      <Touchable
        style={stl(styles.chip, styles.control, unique && styles.chipActive)}
        onPress={$.toggleUnique}
        accessibilityRole='switch'
        accessibilityLabel='隐藏重复封面'
        accessibilityState={{ checked: unique }}
      >
        <Iconfont
          style={styles.icon}
          name={unique ? 'md-check' : 'md-radio-button-off'}
          color={unique ? styles.accent.color : styles.secondary.color}
          size={14}
        />
        <Text style={unique ? styles.accent : styles.secondary} size={12} bold={unique}>
          {unique ? '已去重' : '去重'}
        </Text>
      </Touchable>
      <View style={styles.actions}>
        <GrailSort
          style={styles.chip}
          data={TEMPLES_SORT_DS}
          value={templesSort}
          onSelect={$.selectTemplesSort}
        />
        <Touchable
          style={stl(styles.chip, styles.control)}
          accessibilityRole='button'
          onPress={() => {
            navigation.push('WebBrowser', {
              url: HTML_SINGLE_DOC('acauisbz0gn28vpg'),
              title: '设置角色塔图'
            })
          }}
        >
          <Text style={styles.secondary} size={12}>
            设置塔图
          </Text>
        </Touchable>
      </View>
    </View>
  )
}

export default observer(Head)
