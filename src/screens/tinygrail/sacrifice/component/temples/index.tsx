/*
 * @Author: czy0729
 * @Date: 2019-11-17 12:06:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 固定资产与圣殿列表
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { useStore } from '@stores'
import { useMount } from '@utils/hooks'
import Head from './head'
import List from './list'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Temples() {
  const { $ } = useStore<Ctx>()
  useMount(() => {
    $.fetchQueueUnique([$.fetchCharaTemple])
  })
  const styles = memoStyles()
  return (
    <View>
      <Head />
      {$.charaTemple.list.length ? (
        <>
          <List />
        </>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.hint} size={13} align='center'>
            {$.charaTemple._loaded ? '暂无圣殿' : '正在读取圣殿…'}
          </Text>
        </View>
      )}
    </View>
  )
}

export default observer(Temples)
