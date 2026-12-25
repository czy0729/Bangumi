/*
 * @Author: czy0729
 * @Date: 2021-02-28 14:52:37
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:45:00
 *
 * 通天塔网格条目 (萌王式大圆角方封面 + 遮罩星之力 + 徽标与状态行)
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { LinearGradient, Text, Touchable } from '@components'
import { useNavigation, useStableFn } from '@utils/hooks'
import { HTMLDecode, formatNumber, stl } from '@utils'
import {
  COVER_SHADE_GRADIENT,
  GrailStarForce,
  Level,
  Rank,
  Stars,
  Status,
  TempleCover
} from '@tinygrail/ui'
import {
  COVER_OSS_SIZE,
  LARGE_NAME_MIN_WIDTH,
  NAME_FONT_SIZE_COMPACT,
  NAME_FONT_SIZE_LARGE,
  NAME_FONT_SIZE_SMALL,
  STARS_ICON_SIZE,
  STARS_ICON_SIZE_COMPACT
} from './ds'
import { getRankFrameTone } from '../../utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Item({ item, width, dimmed, compact, style }: Props) {
  const { id, icon, name, rank, stars, level, starForces } = item
  const frameTone = getRankFrameTone(Number(rank) || 0)
  const navigation = useNavigation()

  const handlePress = useStableFn(() => {
    navigation.push('TinygrailSacrifice', {
      monoId: `character/${id}`
    })
  })

  const styles = memoStyles()
  const displayName = HTMLDecode(name || '') || `#${id}`
  const forceText = formatNumber(starForces ?? 0, 0, true)
  const nameSize = compact
    ? NAME_FONT_SIZE_COMPACT
    : width >= LARGE_NAME_MIN_WIDTH
    ? NAME_FONT_SIZE_LARGE
    : NAME_FONT_SIZE_SMALL
  const starsSize = compact ? STARS_ICON_SIZE_COMPACT : STARS_ICON_SIZE

  return (
    <Touchable
      style={stl(styles.cell, dimmed && styles.dimmed, { width }, style)}
      accessibilityRole='button'
      accessibilityLabel={`第${rank || '—'}名 ${displayName}，星之力 ${formatNumber(starForces ?? 0, 0)}`}
      onPress={handlePress}
    >
      <TempleCover
        cover={icon}
        width={width}
        height={width}
        size={COVER_OSS_SIZE}
        framed
        tone={frameTone}
        style={styles.cover}
        imageViewer={false}
        fallback={
          <Text style={styles.fallbackText} size={20} lineHeight={26} bold>
            {displayName.slice(0, 1)}
          </Text>
        }
      >
        <LinearGradient
          style={styles.shade}
          colors={COVER_SHADE_GRADIENT}
          pointerEvents='none'
          hue={false}
        >
          <View style={styles.shadeInner}>
            <GrailStarForce />
            <Text style={styles.shadeText} size={11} lineHeight={15} bold numberOfLines={1}>
              {forceText}
            </Text>
          </View>
        </LinearGradient>
      </TempleCover>

      <View style={styles.info}>
        <View style={styles.rankLine}>
          <Rank value={rank} />
        </View>
        <View style={styles.nameLine}>
          <Text
            style={styles.name}
            type='tinygrailPlain'
            size={nameSize}
            lineHeight={16}
            bold
            numberOfLines={1}
          >
            {displayName}
          </Text>
          <Level value={level} />
        </View>
        <View style={styles.starsLine}>
          <Stars value={stars} size={starsSize} width={width} />
        </View>
        <View style={styles.statusLine}>
          <Status id={id} gems showMenu />
        </View>
      </View>
    </Touchable>
  )
}

export default observer(Item)
