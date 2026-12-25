/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志行
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { HTMLDecode, formatNumber, navigationReference } from '@utils'
import GrailBadge from '../../badge'
import GrailRow from '../../row'
import Rank from '../../rank'
import GrailStarForce from '../../star-force'
import { BADGE } from '../../theme'
import { DRAWER_DURATION } from '../ds'
import { getRankChange, getTypeText } from './utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Log({
  navigation,
  amount,
  fromMonoId,
  icon,
  monoId,
  name,
  oldRank,
  rank,
  time,
  type,
  userName,
  onToggle
}: Props) {
  const styles = memoStyles()
  const navigationRef = navigation || navigationReference()
  const isAskColor = type === 1 || type === 4
  const textMark = type === 1 ? '-' : '+'
  const rankChange = getRankChange(oldRank, rank)
  const typeText = getTypeText(type)
  const typeStyle = type === 3 ? styles.bid : type === 4 ? styles.ask : undefined

  const handlePress = useCallback(() => {
    if (!navigationRef) return

    onToggle()
    setTimeout(() => {
      navigationRef.push('TinygrailSacrifice', {
        monoId: `character/${monoId}`
      })
    }, DRAWER_DURATION)
  }, [monoId, navigationRef, onToggle])
  const handleAvatarPress = useCallback(() => {
    if (!navigationRef) return

    onToggle()
    setTimeout(() => {
      navigationRef.push('Mono', {
        monoId: `character/${monoId}`,
        _name: name
      })
    }, DRAWER_DURATION)
  }, [monoId, name, navigationRef, onToggle])
  const handleFromPress = useCallback(() => {
    if (!fromMonoId || !navigationRef) return

    onToggle()
    setTimeout(() => {
      navigationRef.push('TinygrailSacrifice', {
        monoId: `character/${fromMonoId}`
      })
    }, DRAWER_DURATION)
  }, [fromMonoId, navigationRef, onToggle])

  return (
    <GrailRow
      id={monoId}
      monoId={monoId}
      icon={icon}
      name={name}
      onPress={handlePress}
      onAvatarPress={handleAvatarPress}
      title={
        <>
          <Rank value={rank} />
          <Text
            style={styles.name}
            type='tinygrailPlain'
            size={14}
            lineHeight={16}
            bold
            numberOfLines={1}
          >
            {name}
          </Text>
          {!!rankChange && (
            <GrailBadge style={[styles.change, rankChange > 0 ? styles.up : styles.down]}>
              {`${rankChange > 0 ? '↑' : '↓'}${Math.abs(rankChange)}`}
            </GrailBadge>
          )}
        </>
      }
      right={
        <Touchable onPress={handlePress} accessibilityRole='button'>
          <Text style={styles.time} size={11} lineHeight={16} numberOfLines={1}>
            {time || '—'}
          </Text>
        </Touchable>
      }
      meta={
        <>
          <GrailBadge
            style={[styles.badge, typeStyle]}
            icon={type === 0 ? <GrailStarForce size={BADGE.iconSize} /> : undefined}
          >
            {typeText}
          </GrailBadge>
          <GrailBadge style={[styles.badge, isAskColor ? styles.ask : styles.bid]}>
            {`${textMark}${formatNumber(amount, 0)}`}
          </GrailBadge>
          {!!userName && (
            <Text style={styles.user} size={11} lineHeight={16} shrink numberOfLines={1}>
              {`@${HTMLDecode(userName)}`}
            </Text>
          )}
        </>
      }
      status={
        !userName && !!fromMonoId ? (
          <Touchable
            style={styles.from}
            accessibilityRole='button'
            accessibilityLabel={`查看来自角色 ${fromMonoId} 的资产重组`}
            onPress={handleFromPress}
          >
            <GrailBadge>{`from #${fromMonoId}`}</GrailBadge>
          </Touchable>
        ) : undefined
      }
    />
  )
}

export default observer(Log)
