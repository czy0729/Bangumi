/*
 * @Author: czy0729
 * @Date: 2024-03-07 05:43:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 角色身份与条目入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { feedback, getAdaptiveFontSize, getVisualLength, info, stl } from '@utils'
import { t } from '@utils/fetch'
import Level from '@tinygrail/_/level'
import Rank from '@tinygrail/_/rank'
import Stars from '@tinygrail/_/stars'
import TinygrailStatus from '@tinygrail/_/status'
import { memoStyles } from '../styles'

import type { Ctx } from '../../../types'

function Title() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const text = $.name || `#${$.id}`
  const nameSize = getAdaptiveFontSize(getVisualLength(text), [
    [14, 13],
    [12, 14],
    [10, 15],
    [8, 17],
    [0, 20]
  ])
  return (
    <View>
      <View style={styles.titleRow}>
        <Touchable
          style={styles.nameLink}
          accessibilityLabel={text}
          onPress={() => {
            navigation.push('Mono', { monoId: `character/${$.id}`, _name: $.name })
            t('资产重组.跳转', { to: 'Mono', from: '顶部', monoId: $.id })
          }}
        >
          <View style={styles.nameRow}>
            <Text
              style={styles.name}
              size={nameSize}
              lineHeight={25}
              bold
              numberOfLines={1}
              ellipsizeMode='tail'
            >
              {text}
            </Text>
            <Iconfont name='md-navigate-next' size={18} color={styles.silver.color} />
          </View>
        </Touchable>
        <TinygrailStatus style={styles.status} id={$.monoId} showMenu gems />
      </View>
      <View style={styles.meta}>
        <Rank value={$.rank} />
        {(typeof $.level === 'number' || typeof $.level === 'string') && (
          <Level
            style={styles.badge}
            value={$.level}
            size={12}
            lineHeight={16}
            st={$.chara.st}
          />
        )}
        {!!$.crown && (
          <Text style={stl(styles.gold, styles.badge)} size={12} lineHeight={16} bold>
            ×{$.crown}
          </Text>
        )}
        <Touchable
          onPress={() => {
            info(`${$.stars} 星级`)
            feedback(true)
          }}
        >
          <Flex style={styles.badge} justify='center'>
            <Stars value={$.stars} size={14} />
          </Flex>
        </Touchable>
      </View>
    </View>
  )
}

export default observer(Title)