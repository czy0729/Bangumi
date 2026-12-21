/*
 * @Author: czy0729
 * @Date: 2024-03-08 17:58:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 董事会双列预览与成员明细
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { useStore } from '@stores'
import { useMount } from '@utils/hooks'
import Head from './head'
import { useVisibleCount } from './hooks'
import Item from './item'
import { memoStyles } from './styles'
import { sortMembers } from './utils'

import type { Ctx } from '../../types'

function Users() {
  const { $ } = useStore<Ctx>()
  useMount(() => {
    $.fetchQueueUnique([$.fetchUsers, $.fetchCharaPool])
  })
  const styles = memoStyles()
  const recent = $.state.usersSort === '最近活跃'
  const total = $.total
  const members = sortMembers($.users.list, recent)
  const { visible, remain, showMore } = useVisibleCount(members.length)

  return (
    <View>
      <Head />
      {!visible && (
        <Text style={styles.hint} size={13} align='center'>
          {$.users._loaded ? '暂无成员' : '正在读取董事会…'}
        </Text>
      )}
      <View style={styles.grid}>
        {members.slice(0, visible).map(({ member, index }) => (
          <Item
            key={member.name || `${member.nickName}-${index}`}
            member={member}
            index={index}
            total={total}
            recent={recent}
            hash={$.hash}
          />
        ))}
      </View>
      {remain > 0 && (
        <Touchable
          style={styles.link}
          accessibilityRole='button'
          accessibilityLabel={`展示更多董事会成员，剩余 ${remain} 人`}
          onPress={showMore}
        >
          <Text style={styles.secondary} size={12} lineHeight={18} bold>
            展示更多（剩余 {remain} 人）
          </Text>
        </Touchable>
      )}
    </View>
  )
}

export default observer(Users)
