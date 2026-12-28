/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 22:00:00
 *
 * 排行榜分组筛选标签
 */
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { observer } from 'mobx-react'
import {
  Divider,
  Flex,
  getGridMetrics,
  Heatmap,
  Iconfont,
  Text,
  Touchable,
  useLayoutSize
} from '@components'
import { ItemSetting } from '@_'
import { _ } from '@stores'
import { stl } from '@utils'
import { t } from '@utils/fetch'
import useStableFn from '@utils/hooks/useStableFn'
import { hasRankFilters } from '../../store/utils'
import { EVENTS, FILTERS } from './ds'
import { getVisibleIndexes } from './utils'
import { LABEL_SIZE, memoStyles } from './styles'

import type { ChipProps, FilterProps, FiltersProps } from './types'

const Chip = observer(function Chip({ row, index, width, active, onSelect }: ChipProps) {
  const label = row.labels[index]
  const styles = memoStyles()
  const handlePress = useStableFn(() => onSelect(index))
  return (
    <Pressable
      style={stl(styles.chip, { width }, active && styles.selected)}
      hitSlop={_.sm / 2}
      accessibilityRole='radio'
      accessibilityLabel={`${row.title}，${label}`}
      accessibilityState={{ checked: active }}
      onPress={handlePress}
    >
      <Text type={active ? 'main' : 'desc'} size={LABEL_SIZE} bold={active} align='center'>
        {label}
      </Text>
    </Pressable>
  )
})

const Filter = observer(function Filter({ $, row, value, width }: FilterProps) {
  const { key, title, labels, values } = row
  const styles = memoStyles()
  const [expanded, setExpanded] = useState(false)
  const selected = values.findIndex(item => item === value)
  const fontSize = LABEL_SIZE + _.fontSizeAdjust + _.device(0, _.padIncrease)
  const { columns, itemWidth } = getGridMetrics({
    width,
    minItemWidth: row.minChars * fontSize + _.sm * 2,
    maxColumns: labels.length,
    gap: _.sm
  })
  const limit = columns * 2
  const indexes = getVisibleIndexes(labels.length, expanded ? labels.length : limit, selected)
  const handleExpand = useStableFn(() => setExpanded(prev => !prev))
  const handleSelect = useStableFn((index: number) => {
    if (index === selected) return
    $.setOptions({ [key]: values[index] })
    t(EVENTS[key], { [key]: labels[index] })
  })

  return (
    <View>
      <Flex style={styles.heading} justify='between'>
        <Text type='title' size={LABEL_SIZE} bold>
          {title}
        </Text>
        {labels.length > limit && (
          <Touchable
            hitSlop={8}
            accessibilityRole='button'
            accessibilityLabel={`${expanded ? '收起' : '展开'}${title}`}
            accessibilityState={{ expanded }}
            onPress={handleExpand}
          >
            <Flex>
              <Text type='sub' size={12}>
                {expanded ? '收起' : `展开 (${labels.length - limit})`}
              </Text>
              <Iconfont
                name={expanded ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
                size={16}
                color={_.colorSub}
              />
            </Flex>
          </Touchable>
        )}
        <Heatmap id={EVENTS[key]} />
      </Flex>
      <Flex style={styles.chips} wrap='wrap' align='stretch'>
        {indexes.map(index => (
          <Chip
            key={index}
            index={index}
            row={row}
            width={itemWidth}
            active={selected === index}
            onSelect={handleSelect}
          />
        ))}
      </Flex>
    </View>
  )
})

function Filters({ $, pending }: FiltersProps) {
  const { width, handleLayout } = useLayoutSize()
  const rows = FILTERS[$.state.type]
  if (!rows?.length) return null

  return (
    <>
      <ItemSetting
        hd='筛选条件'
        ft={
          hasRankFilters($.state, pending) && (
            <Touchable hitSlop={12} accessibilityRole='button' onPress={$.onClearFilters}>
              <Text type='main' size={13}>
                重置
              </Text>
            </Touchable>
          )
        }
      />
      <View style={memoStyles().filters} onLayout={handleLayout}>
        {!!width &&
          rows.map(row => (
            <Filter
              key={row.key}
              $={$}
              row={row}
              width={width}
              value={pending?.[row.key] ?? $.state[row.key]}
            />
          ))}
      </View>
      <Divider />
    </>
  )
}

export default observer(Filters)
