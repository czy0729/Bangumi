/*
 * @Author: czy0729
 * @Date: 2026-12-20 12:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 胜率榜单行
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, Text } from '@components'
import { _ } from '@stores'
import { stl, tinygrailOSS } from '@utils'
import { MEDALS } from '../ds'
import { memoStyles } from '../styles'
import { formatDuelRate, getDuelNameSize } from '../../../utils'
import HeroMeta from '../hero-meta'

import type { RankRowProps } from '../types'

function RankRow({ entry, rank, playerId }: RankRowProps) {
  const styles = memoStyles()
  const { hero, player, wins, draws, losses, rate } = entry
  const owner = player || hero?.Player
  const mine = !!owner?.Id && owner.Id === playerId
  const qualified = entry.qualified !== false
  const name = player ? player.Nickname || '未知玩家' : hero?.Name || '见习主将'
  const src = player ? player.Avatar : hero?.Icon && tinygrailOSS(hero.Icon, 150)
  const height = player ? 44 : 60
  const radius = player ? 22 : 8
  return (
    <View style={stl(styles.rankRow, mine && styles.mine)}>
      <Text
        style={stl(styles.rank, { color: (qualified && MEDALS[rank - 1]) || _.colorTinygrailText })}
        size={14}
        bold
        align='center'
        numberOfLines={1}
      >
        {qualified ? String(rank).padStart(2, '0') : '—'}
      </Text>
      {src ? (
        <Image src={src} size={44} height={height} radius={radius} skeletonType='tinygrail' />
      ) : (
        <View style={stl(styles.blank, { height, borderRadius: radius })} />
      )}
      <View style={styles.info}>
        <Text type='tinygrailPlain' size={getDuelNameSize(name, 15, 12)} bold numberOfLines={1}>
          {name}
        </Text>
        {!!hero && <HeroMeta hero={hero} />}
        <Text type='tinygrailText' size={11} numberOfLines={1}>
          {player
            ? `托管 ${entry.automatic ?? 0} · 被匹配 ${entry.defending ?? 0}`
            : owner?.Nickname || '未知玩家'}
        </Text>
      </View>
      <View style={styles.rate}>
        <Text style={styles.number} type='tinygrailPlain' size={18} bold>
          {formatDuelRate(rate)}
        </Text>
        <Text type='tinygrailText' size={11} align='right'>
          {wins}胜 {draws}平 {losses}负
        </Text>
        {!qualified && (
          <Text type='tinygrailText' size={11}>
            待上榜
          </Text>
        )}
      </View>
    </View>
  )
}

export default observer(RankRow)
