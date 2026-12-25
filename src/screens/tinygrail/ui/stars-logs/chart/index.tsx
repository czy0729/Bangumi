/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志角色变动图表
 */
import { useMemo } from 'react'
import { ScrollView, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, MaskGradient, Touchable } from '@components'
import { useMask } from '@components/scroll-view/mask'
import { _, tinygrailStore } from '@stores'
import { SCROLL_VIEW_RESET_PROPS } from '@constants'
import { feedback, formatNumber } from '@utils'
import GrailAvatar from '../../avatar'
import GrailBadge from '../../badge'
import GrailBar from '../../bar'
import { CHART_AVATAR_SIZE, CHART_BAR_WIDTH, MASK_FADE_SIZE, MASK_MIDDLE_ALPHA } from '../ds'
import { memoStyles } from './styles'

import type { ChartDatum, Props } from './types'

function Chart({ onPress }: Props) {
  const styles = memoStyles()
  const mask = useMask(_.colorTinygrailContainerRaw, MASK_MIDDLE_ALPHA)
  const { list, _loaded } = tinygrailStore.starLogs

  const { items, maxPositive, maxNegative } = useMemo(() => {
    if (!_loaded) return { items: [] as ChartDatum[], maxPositive: 1, maxNegative: 1 }

    const aggregated: Record<string, ChartDatum> = {}
    for (const item of list) {
      if (item.type !== 0 && item.type !== 1 && item.type !== 5) continue

      const isNegative = item.type === 1
      const key = `${isNegative ? 1 : 0}|${item.monoId}`
      const amount = isNegative ? -item.amount : item.amount
      if (!aggregated[key]) {
        aggregated[key] = {
          key,
          type: isNegative ? 1 : 0,
          monoId: item.monoId,
          name: item.name,
          icon: item.icon,
          amount
        }
      } else {
        aggregated[key].amount += amount
      }
    }

    const positive = Object.values(aggregated)
      .filter(item => item.type === 0)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10)
    const negative = Object.values(aggregated)
      .filter(item => item.type === 1)
      .sort((a, b) => a.amount - b.amount)
      .slice(0, 10)
      .reverse()

    return {
      items: [...positive, ...negative],
      maxPositive: Math.max(...positive.map(item => Math.abs(item.amount)), 0) || 1,
      maxNegative: Math.max(...negative.map(item => Math.abs(item.amount)), 0) || 1
    }
  }, [_loaded, list])

  if (!_loaded || !items.length) return null

  return (
    <View style={styles.chart}>
      <View onLayout={mask.handleLayout}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          horizontal
          showsHorizontalScrollIndicator={false}
          onScroll={mask.handleScroll}
          onContentSizeChange={mask.handleContentSizeChange}
          scrollEventThrottle={16}
          {...SCROLL_VIEW_RESET_PROPS}
        >
          <Flex style={styles.row}>
            {items.map(item => {
              const positive = item.type === 0
              const amount = Math.abs(item.amount)
              const sign = item.amount > 0 ? '+' : item.amount < 0 ? '-' : ''
              const amountText = `${sign}${formatNumber(amount, 0, true)}`
              const percent = (amount / (positive ? maxPositive : maxNegative)) * 100
              return (
                <Touchable
                  key={item.key}
                  accessibilityRole='button'
                  accessibilityLabel={`${item.name} ${amountText}`}
                  onPress={() => {
                    const index = list.findIndex(
                      i =>
                        i.monoId === item.monoId &&
                        (item.type === 1 ? i.type === 1 : i.type === 0 || i.type === 5)
                    )
                    if (index !== -1) {
                      onPress(index)
                      feedback(true)
                    }
                  }}
                >
                  <Flex style={styles.item} direction='column'>
                    <GrailBadge style={[styles.amount, positive ? styles.bid : styles.ask]}>
                      {amountText}
                    </GrailBadge>
                    <GrailBar
                      style={styles.track}
                      percent={percent}
                      color={positive ? _.colorBid : _.colorAsk}
                      vertical
                      thickness={CHART_BAR_WIDTH}
                    />
                    <GrailAvatar icon={item.icon} name={item.name} size={CHART_AVATAR_SIZE} />
                  </Flex>
                </Touchable>
              )
            })}
          </Flex>
        </ScrollView>
        <MaskGradient
          positionStyle={styles.fadeLeft}
          animatedStyle={mask.leftMaskStyle}
          colors={mask.maskColors}
          width={MASK_FADE_SIZE}
        />
        <MaskGradient
          positionStyle={styles.fadeRight}
          animatedStyle={mask.rightMaskStyle}
          colors={mask.maskColors}
          width={MASK_FADE_SIZE}
          reverse
        />
      </View>
    </View>
  )
}

export default observer(Chart)
