/*
 * @Author: czy0729
 * @Date: 2024-03-07 05:43:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:30:00
 *
 * 角色身份与条目入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { feedback, info } from '@utils'
import { t } from '@utils/fetch'
import Level from '@tinygrail/_/level'
import Rank from '@tinygrail/_/rank'
import Stars from '@tinygrail/_/stars'
import { memoStyles } from '../styles'

import type { Ctx } from '../../../types'

function Title() {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  return (
    <View>
      <Touchable
        onPress={() => {
          navigation.push('Mono', { monoId: `character/${$.id}`, _name: $.name })
          t('资产重组.跳转', { to: 'Mono', from: '顶部', monoId: $.id })
        }}
      >
        <View style={styles.nameRow}>
          <Text style={styles.name} size={20} lineHeight={25} bold numberOfLines={1}>
            {$.name || `#${$.id}`}
          </Text>
          <Iconfont name='md-navigate-next' size={18} color={styles.silver.color} />
        </View>
      </Touchable>
      <View style={styles.meta}>
        <Text style={styles.silver} size={12} numberOfLines={1}>
          #{$.id}
        </Text>
        <Rank value={$.rank} />
        {(typeof $.level === 'number' || typeof $.level === 'string') && (
          <Level
            style={$.level === 0 ? styles.badge : styles.level}
            value={$.level}
            size={12}
            lineHeight={16}
            st={$.chara.st}
          />
        )}
        <Touchable
          onPress={() => {
            info(`${$.stars} 星级`)
            feedback(true)
          }}
        >
          <Flex>
            <Stars value={$.stars} size={14} />
          </Flex>
        </Touchable>
      </View>
    </View>
  )
}

export default observer(Title)