/*
 * @Author: czy0729
 * @Date: 2026-12-20 12:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 03:46:00
 *
 * 胜率榜单行
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { _ } from '@stores'
import {
  COLOR_SECTION,
  FundGlow,
  GrailAvatar,
  Level,
  Rank,
  ROW_AVATAR_SIZE,
  TempleCover
} from '@tinygrail/ui'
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
  return (
    <View style={styles.rankRow}>
      {mine && <FundGlow color={_.select(...COLOR_SECTION.blue)} />}
      {player ? (
        <GrailAvatar icon={player.Avatar || ''} name={name} size={ROW_AVATAR_SIZE} />
      ) : (
        <TempleCover
          cover={hero?.Icon}
          width={64}
          height={86}
          radius={10}
          size={150}
          framed
          level={hero?.Tier}
          refine={hero?.Refine}
          imageViewer={false}
          fallback={<Text type='tinygrailText'>{name.slice(0, 1)}</Text>}
        />
      )}
      <View style={styles.info}>
        <Flex style={styles.title}>
          {qualified && <Rank value={rank} />}
          {!player && !!hero && <Level value={hero.Level} size={10} lineHeight={14} />}
          <Text
            style={styles.name}
            type='tinygrailPlain'
            size={getDuelNameSize(name, 14, 12)}
            lineHeight={20}
            bold
            numberOfLines={1}
          >
            {name}
          </Text>
          {mine && (
            <Text style={styles.mine} size={11} bold>
              我
            </Text>
          )}
        </Flex>
        {!player && hero ? (
          <HeroMeta hero={hero} />
        ) : (
          <Text style={styles.secondary} size={11} lineHeight={16} numberOfLines={1}>
            {player ? `托管 ${entry.automatic ?? 0} · 被匹配 ${entry.defending ?? 0}` : '未知玩家'}
          </Text>
        )}
      </View>
      <View style={styles.rate}>
        <Text style={styles.number} type='tinygrailPlain' size={16} lineHeight={22} bold>
          {formatDuelRate(rate)}
        </Text>
        <Text style={styles.secondary} size={11} lineHeight={16} align='right'>
          {wins}胜 {draws}平 {losses}负
        </Text>
        {!qualified && (
          <Text style={styles.secondary} size={11}>
            待上榜
          </Text>
        )}
      </View>
    </View>
  )
}

export default observer(RankRow)
