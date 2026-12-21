/*
 * @Author: czy0729
 * @Date: 2024-03-11 06:08:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 圣殿当前股息与精炼预估
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, Text } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { stl, toFixed, tinygrailOSS } from '@utils'
import { useMount } from '@utils/hooks'
import TempleFrame from '@tinygrail/_/item-temple/cover/frame'
import TinygrailProgress from '@tinygrail/_/progress'
import Rank from '@tinygrail/_/rank'
import { calculateRate, calculateTempleRate, decimal } from '@tinygrail/_/utils'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'
import { FRAME } from '@tinygrail/ui'

const COVER_RATIO = 76 / 102
const COVER_EXTRA = 3

export const Temple = observer(function Temple() {
  const { $ } = useStore<Ctx>()
  useMount(() => {
    $.fetchQueueUnique([$.fetchTest, $.fetchMyTemple])
  })
  const styles = memoStyles()
  const [contentHeight, setContentHeight] = useState(0)
  const coverHeight = (contentHeight || 102) + COVER_EXTRA
  const coverWidth = coverHeight * COVER_RATIO
  const { assets, sacrifices } = $.myTemple
  if (!assets) {
    return (
      <View style={stl(styles.field, styles.empty)}>
        <Text style={styles.secondary} size={13}>
          需要先制造圣殿才能精炼
        </Text>
      </View>
    )
  }

  const { cover, level: templeLevel, refine, userStarForces } = $.myTemple
  const src = tinygrailOSS(cover || $.icon, 480)
  const level = Number($.level || 0)
  const templeRate = calculateTempleRate($.rate, $.rank, $.stars, level, refine)
  return (
    <View style={styles.card}>
      <View style={[styles.cover, { width: coverWidth, height: coverHeight }]}>
        {src ? (
          <TempleFrame level={templeLevel} refine={refine}>
            <Image
              style={styles.image}
              src={src}
              size={coverWidth - FRAME * 2}
              height={coverHeight - FRAME * 2}
              radius={0}
              resizeMode='cover'
              skeletonType='tinygrail'
            />
          </TempleFrame>
        ) : (
          <View style={styles.coverFallback}>
            <Text style={styles.secondary} size={24} bold>
              {$.name?.slice(0, 1) || '—'}
            </Text>
          </View>
        )}
      </View>
      <View
        style={styles.info}
        onLayout={event => setContentHeight(event.nativeEvent.layout.height)}
      >
        <View style={styles.titleRow}>
          <Rank value={$.rank} />
          <Text type='tinygrailPlain' size={16} lineHeight={20} bold>
            精炼 +{refine || 0}
          </Text>
        </View>
        <View style={styles.metrics}>
          <View style={styles.metric}>
            <Text style={styles.secondary} size={11} lineHeight={15}>
              活股股息
            </Text>
            <Text style={styles.number} type='tinygrailPlain' size={16} lineHeight={20} bold>
              {toFixed(calculateRate($.rate, $.rank, $.stars), 1)}
            </Text>
          </View>
          <View style={styles.sep} />
          <View style={styles.metric}>
            <Text style={styles.secondary} size={11} lineHeight={15}>
              圣殿股息
            </Text>
            <Text style={styles.number} type='tinygrailPlain' size={16} lineHeight={20} bold>
              {toFixed(templeRate, 1)}
            </Text>
          </View>
        </View>
        <TinygrailProgress
          size='md'
          assets={assets}
          sacrifices={sacrifices}
          refine={refine}
          star={userStarForces >= 10000}
        />
      </View>
    </View>
  )
})

export const Estimate = observer(function Estimate({ refine }: { refine: number }) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { assets } = $.myTemple
  if (!assets) return null

  const level = Number($.level || 0)
  const templeRate = calculateTempleRate($.rate, $.rank, $.stars, level, refine)
  const templeRateNext = calculateTempleRate($.rate, $.rank, $.stars, level, refine + 1)
  const totalTempleRate = templeRate * assets
  const totalTempleRateNext = templeRateNext * assets
  const templeRateFail = calculateTempleRate($.rate, $.rank, $.stars, level, 0)
  const totalTempleRateFail = templeRateFail * assets
  const rows = [
    ['圣殿股息', toFixed(templeRate, 1), toFixed(templeRateNext, 1), toFixed(templeRateFail, 1)],
    [
      '圣殿总息',
      decimal(totalTempleRate),
      decimal(totalTempleRateNext),
      decimal(totalTempleRateFail)
    ],
    [
      '税后变化',
      '—',
      `+${decimal(tinygrailStore.testRatio * (totalTempleRateNext - totalTempleRate))}`,
      decimal(tinygrailStore.testRatio * (totalTempleRateFail - totalTempleRate))
    ]
  ]
  return (
    <View style={styles.table}>
      <View style={styles.tr}>
        <Text style={stl(styles.label, styles.secondary)} size={11}>
          股息预估
        </Text>
        {[`当前 (+${refine})`, `成功 (+${refine + 1})`, '崩坏 (+0)'].map(head => (
          <Text
            key={head}
            style={stl(styles.cell, styles.secondary)}
            size={11}
            align='right'
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {head}
          </Text>
        ))}
      </View>
      {rows.map(([label, current, success, fail]) => (
        <View key={label} style={styles.tr}>
          <Text style={styles.label} type='tinygrailPlain' size={12}>
            {label}
          </Text>
          <Text style={styles.cell} type='tinygrailPlain' size={12} align='right' numberOfLines={1}>
            {current}
          </Text>
          <Text style={styles.cell} type='bid' size={12} align='right' bold numberOfLines={1}>
            {success}
          </Text>
          <Text style={styles.cell} type='ask' size={12} align='right' numberOfLines={1}>
            {fail}
          </Text>
        </View>
      ))}
    </View>
  )
})

export default Temple
