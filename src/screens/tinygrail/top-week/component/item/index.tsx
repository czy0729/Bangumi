/*
 * @Author: czy0729
 * @Date: 2025-07-28 21:43:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, LinearGradient, Text, Touchable } from '@components'
import { _ } from '@stores'
import { formatNumber, stl } from '@utils'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import {
  BADGE,
  COVER_SHADE_GRADIENT,
  GrailBadge,
  Level,
  Status,
  TempleCover
} from '@tinygrail/ui'
import { getMoneyValue, getPeopleCount, getRankFrameTone } from '../../utils'
import RankMark from './rank-mark'
import { SHADE_FONT_SIZE } from './ds'
import { getCoverLayout } from './utils'
import { memoStyles } from './styles'

import type { Props } from './types'

/** 每周萌王项目: 原拼格, 圣殿框塔图遮罩放溢出资金, 其余信息徽标化 */
function Item({
  cover = '',
  assets,
  extra,
  history,
  id,
  level,
  name,
  price,
  rank,
  rankChange,
  sacrifices,
  type
}: Props) {
  const navigation = useNavigation()
  const styles = memoStyles()

  const size = rank <= 1 ? 'lg' : rank <= 3 ? 'md' : rank <= 6 ? 'sm' : 'xs'
  const textSize = 14 - (size === 'lg' ? 1 : size === 'md' ? 2 : 4)
  const coverLayout = getCoverLayout(size, _.window.width)
  const shadeFontSize = SHADE_FONT_SIZE[size]
  const frameTone = getRankFrameTone(rank)

  const extraText = formatNumber(extra, 2, true)
  const people = getPeopleCount({ type, assets }, history)
  const showPeople = people > 0
  const avgValue = getMoneyValue({ type, assets, extra, price, sacrifices }, history)
  const showAvg = Number.isFinite(avgValue) && avgValue > 0
  const avgText = showAvg ? formatNumber(avgValue, 2, true) : ''

  const rankChangeBadge =
    rankChange === 'new'
      ? { text: '新进', tone: 'gold' as const }
      : rankChange
        ? {
            text: rankChange > 0 ? `+${rankChange}` : `${rankChange}`,
            style: rankChange > 0 ? styles.upBadge : styles.downBadge
          }
        : null

  return (
    <Touchable
      onPress={() => {
        navigation.push('TinygrailSacrifice', {
          monoId: `character/${id}`
        })

        t('每周萌王.跳转', {
          to: 'TinygrailSacrifice',
          monoId: id
        })
      }}
    >
      <Flex
        style={stl(styles.item, { height: coverLayout.itemHeight })}
        direction='column'
        justify='center'
        align='center'
      >
        <View style={styles.info}>
          <View pointerEvents='none'>
            <TempleCover
              style={styles.cover}
              cover={cover}
              width={coverLayout.width}
              height={coverLayout.height}
              size={480}
              framed
              tone={frameTone}
              imageViewer={false}
              fallback={
                <Text style={styles.fallbackText} size={20} lineHeight={26} bold>
                  {(name || '').slice(0, 1)}
                </Text>
              }
            >
              <LinearGradient
                style={stl(styles.shade, { height: coverLayout.shadeHeight })}
                colors={COVER_SHADE_GRADIENT}
                pointerEvents='none'
                hue={false}
              />
              <View style={styles.shadeTextWrap} pointerEvents='none'>
                <Text
                  style={styles.shadeText}
                  size={shadeFontSize}
                  lineHeight={shadeFontSize + 4}
                  bold
                  numberOfLines={1}
                  align='center'
                >
                  +{extraText}
                </Text>
              </View>
            </TempleCover>
          </View>

          <View style={styles.nameTouch}>
            <View style={styles.nameLine}>
              <Text
                style={styles.name}
                type='tinygrailPlain'
                size={textSize}
                lineHeight={textSize + 2}
                bold
                numberOfLines={1}
                align='center'
              >
                {name}
              </Text>
              <Level
                style={styles.level}
                value={level}
                size={BADGE.size}
                lineHeight={BADGE.lineHeight}
              />
            </View>
          </View>

          <View style={stl(styles.badgeLine, { height: coverLayout.badgeHeight })}>
            {showPeople && <GrailBadge>{`${formatNumber(people, 0)}人`}</GrailBadge>}
            {showAvg && <GrailBadge tone='gold'>{`₵${avgText}`}</GrailBadge>}
            {!!rankChangeBadge && (
              <GrailBadge
                tone={rankChangeBadge.tone}
                style={rankChangeBadge.style}
                size={BADGE.size}
                lineHeight={BADGE.lineHeight}
              >
                {rankChangeBadge.text}
              </GrailBadge>
            )}
          </View>

          <View style={styles.statusRow}>
            <Status id={id} gems showMenu />
          </View>
        </View>

        <RankMark rank={rank} size={size} />
      </Flex>
    </Touchable>
  )
}

export default observer(Item)