/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 07:49:00
 *
 * 对战大厅
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { SafeAreaBottom, Text, Touchable } from '@components'
import { confirm } from '@utils'
import { useStableFn } from '@utils/hooks'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import { GrailDivider, GrailSubmit } from '@tinygrail/ui'
import Fighter from '../fighter'
import Replays from '../replays'
import { memoStyles } from './styles'

import type { Props } from './types'

function Lobby({ duel, onPick, onOpen, onArchive }: Props) {
  const styles = memoStyles()
  const { hero, lobby, startMode, history, heroes } = duel
  const unavailable = !heroes.length
    ? '暂无可出战的圣殿'
    : !lobby.accepting
    ? '圣殿暂不接受对战'
    : ''
  const paidReason =
    unavailable ||
    (!lobby.paid || !lobby.selling
      ? '暂时无法购买刮刮乐'
      : lobby.remaining <= 0
      ? '今日次数已用完'
      : '')
  const handleMatch = useStableFn(() => {
    if (paidReason) return
    confirm('将消耗 1 份刮刮乐（₵1,000），确定开始对战？', () => startMode(false), '圣殿对战')
  })
  return (
    <>
      <TinygrailScrollView contentContainerStyle={styles.content}>
        <View style={styles.stage}>
          <Fighter fighter={hero} onPress={heroes.length ? onPick : undefined} />
          <View style={styles.versus}>
            <View style={styles.slash} />
            <Text
              style={styles.vs}
              type='tinygrailPlain'
              size={22}
              numberOfLines={1}
              adjustsFontSizeToFit
              bold
            >
              VS
            </Text>
          </View>
          <Fighter />
        </View>
        <View style={styles.match}>
          <Text type='tinygrailPlain' size={17} lineHeight={22} bold align='center'>
            刮刮乐对战
          </Text>
          <Text style={styles.price} type='tinygrailText' size={13} lineHeight={20} align='center'>
            ₵1,000 / 局 · 今日剩余 {lobby.remaining} 次
          </Text>
          {paidReason ? (
            <View style={styles.action}>
              <Text type='tinygrailText' size={14} lineHeight={20} align='center'>
                {paidReason}
              </Text>
            </View>
          ) : (
            <GrailSubmit title='开始匹配' tone='green' showIcon={false} onPress={handleMatch} />
          )}
          {!unavailable && (
            <Touchable style={styles.action} onPress={() => startMode(true)}>
              <Text type='tinygrailPlain' size={14} lineHeight={20} bold>
                免费练习
              </Text>
              <Text type='tinygrailText' size={11} lineHeight={20}>
                不扣次数 · 无奖励
              </Text>
            </Touchable>
          )}
        </View>
        <Replays history={history} onOpen={onOpen} />
      </TinygrailScrollView>
      <SafeAreaBottom type='paddingBottom' style={styles.dock}>
        <View style={styles.row}>
          <Touchable style={styles.nav} onPress={() => onArchive('history')}>
            <Text type='tinygrailPlain' size={14} bold>
              对局记录
            </Text>
          </Touchable>
          <GrailDivider />
          <Touchable style={styles.nav} onPress={() => onArchive('temple')}>
            <Text type='tinygrailPlain' size={14} bold>
              胜率排行
            </Text>
          </Touchable>
        </View>
      </SafeAreaBottom>
    </>
  )
}

export default observer(Lobby)
