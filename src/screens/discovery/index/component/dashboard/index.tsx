/*
 * @Author: czy0729
 * @Date: 2019-08-10 17:53:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 06:04:28
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Heatmap, Text } from '@components'
import { StatusBarPlaceholder } from '@_'
import { useStore } from '@stores'
import Award from '../award'
import Live2DMenu from '../live-2d-menu'
import { formatCount } from '../online-modal/utils'
import OnlineStatus from '../online-status'
import SortMenu from '../sort-menu'
import Today from '../today'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

/** 今日上映文案中的数字统一加千分位 */
function formatToday(text: string) {
  return text.replace(/\d+/g, match => formatCount(Number(match)))
}

function Dashboard() {
  const { $ } = useStore<Ctx>()

  const styles = memoStyles()

  const { dragging } = $.state

  return (
    <>
      <StatusBarPlaceholder />
      {!dragging && (
        <View>
          <Award />
          <Heatmap id='发现.跳转' to='Award' />
        </View>
      )}
      <SortMenu />
      {!dragging && (
        <>
          <Flex style={styles.wrap}>
            <OnlineStatus />
            <Flex.Item>
              <Text style={styles.compact} align='right' size={11} numberOfLines={1}>
                {formatToday($.today || $.home.today)}
              </Text>
            </Flex.Item>
            <Live2DMenu />
          </Flex>
          <Today />
        </>
      )}
    </>
  )
}

export default observer(Dashboard)
