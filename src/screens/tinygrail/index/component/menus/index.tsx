/*
 * @Author: czy0729
 * @Date: 2019-09-14 20:37:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-20 17:57:03
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { useStore } from '@stores'
import { Rewards } from '../btns'
import MenuItem from '../menu-item'
import { DISCOVER, TOOLS, TRADES } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Menus() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const counts = {
    bid: $.list('bid').list.length,
    asks: $.list('asks').list.length,
    auction: $.list('auction').list.filter(item => item.state === 0).length
  }

  return (
    <>
      <View style={styles.card}>
        <Flex style={styles.tradeRow}>
          <MenuItem kind='trade' title='我的持仓' pathname='TinygrailCharaAssets' />
          {TRADES.map(({ title, type }) => (
            <MenuItem
              key={type}
              kind='trade'
              title={title}
              pathname='TinygrailBid'
              config={{ type }}
              count={counts[type]}
            />
          ))}
        </Flex>
      </View>
      <Flex style={styles.grid} wrap='wrap'>
        {DISCOVER.map(item => (
          <MenuItem key={item.pathname} kind='discover' {...item} />
        ))}
      </Flex>
      <View style={styles.tools}>
        <Flex>
          {TOOLS.map(item => (
            <MenuItem key={item.pathname} kind='tool' {...item} />
          ))}
        </Flex>
        <Rewards />
      </View>
    </>
  )
}

export default observer(Menus)
