/*
 * @Author: czy0729
 * @Date: 2020-07-01 17:20:47
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 08:35:00
 */
import { View } from 'react-native'
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { formatNumber, HTMLDecode, stl, toFixed } from '@utils'
import {
  CONTROL,
  GrailAvatar,
  GrailInlineDivider,
  GrailStarForce,
  Level,
  Rank,
  TempleCard
} from '@tinygrail/ui'
import { calculateRate } from '../../utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Item({
  mode = 'temple',
  type,
  src,
  name,
  level,
  extra,
  assets = 0,
  sacrifices = 0,
  refine = 0,
  selected,
  dimmed,
  focus = 'dividend',
  width = 0,
  item,
  onPress
}: Props) {
  const handlePress = useCallback(() => {
    if (dimmed) return
    onPress(item)
  }, [dimmed, item, onPress])

  const styles = memoStyles()

  if (mode === 'character') {
    const isBid = type === 'bid'
    const baseValue = item.rate == null ? null : toFixed(item.rate, 1)
    const baseDividend = baseValue == null || Number(baseValue) === 0 ? '—' : `+${baseValue}`
    const actualValue = toFixed(calculateRate(item.rate, item.rank, item.stars), 1)
    const actualDividend = Number(actualValue) === 0 ? '—' : `+${actualValue}`
    return (
      <Touchable
        withoutFeedback
        accessibilityRole='checkbox'
        accessibilityState={{ checked: !!selected, disabled: !!dimmed }}
        onPress={handlePress}
      >
        <View
          pointerEvents='none'
          style={stl(
            styles.row,
            selected && (isBid ? styles.rowSelectedBid : styles.rowSelectedAsk),
            dimmed && styles.dimmed
          )}
        >
          <GrailAvatar icon={src} name={name} size={CONTROL.regular} />
          <View style={styles.rowBody}>
            <View style={styles.rowMain}>
              <Rank value={item.rank} size={10} lineHeight={14} />
              <View style={styles.rowLevel}>
                <Level value={level} st={item.st} size={10} lineHeight={14} />
              </View>
              <Text
                style={styles.rowName}
                type='tinygrailPlain'
                size={11}
                lineHeight={15}
                bold
                numberOfLines={1}
              >
                {HTMLDecode(name || '')}
              </Text>
            </View>
            <View style={styles.rowMetaLine}>
              {!!item.current && (
                <Text
                  style={styles.rowPrice}
                  type='tinygrailPlain'
                  size={10}
                  lineHeight={14}
                  numberOfLines={1}
                >
                  ₵{formatNumber(item.current, 0)}
                </Text>
              )}
              {focus === 'dividend' && (
                <View style={styles.rowDividendGroup}>
                  <Text style={styles.rowDividend} size={10} lineHeight={14} numberOfLines={1}>
                    {baseDividend}
                  </Text>
                  <GrailInlineDivider />
                  <Text style={styles.rowDividend} size={10} lineHeight={14} numberOfLines={1}>
                    {actualDividend}
                  </Text>
                </View>
              )}
              {focus === 'stock' && !!extra && (
                <Text style={styles.rowStock} size={10} lineHeight={14} numberOfLines={1}>
                  {extra}
                </Text>
              )}
              {focus === 'starForce' && (
                <View style={styles.rowDividendGroup}>
                  <GrailStarForce size={12} />
                  <Text style={styles.rowStarForce} size={10} lineHeight={14} bold numberOfLines={1}>
                    {formatNumber(item.starForces || 0, 0, true)}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </Touchable>
    )
  }

  const isBid = type === 'bid'

  if (width <= 0) return null

  return (
    <View style={stl(styles.wrap, { width }, dimmed && styles.dimmed)}>
      {!!selected && (
        <View
          pointerEvents='none'
          style={stl(styles.selection, isBid ? styles.selectedBid : styles.selectedAsk)}
        />
      )}
      <View style={styles.content}>
        <TempleCard
          width={width}
          square
          cover={src}
          level={level}
          refine={refine}
          assets={assets}
          sacrifices={sacrifices}
          star={item.userStarForces >= 10000}
          onPress={handlePress}
          title={
            <View style={styles.titleRow}>
              <Level value={level} st={item.st} size={10} lineHeight={14} />
              <Text style={styles.name} size={11} lineHeight={15} bold numberOfLines={1}>
                {HTMLDecode(name || '')}
              </Text>
            </View>
          }
          extra={extra}
          extraSize={10}
        />
      </View>
    </View>
  )
}

export default observer(Item)
