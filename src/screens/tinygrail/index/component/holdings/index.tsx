/*
 * @Author: czy0729
 * @Date: 2026-12-29 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 18:00:00
 *
 * 首页持仓列表
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { useStore } from '@stores'
import MenuItem from '../menu-item'
import { TRADES } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Holdings() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const counts = {
    bid: $.list('bid').list.length,
    asks: $.list('asks').list.length,
    auction: $.list('auction').list.filter(item => item.state === 0).length
  }

  return (
    <View style={styles.card}>
      <Flex style={styles.tradeRow} justify='between'>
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
  )
}

export default observer(Holdings)
