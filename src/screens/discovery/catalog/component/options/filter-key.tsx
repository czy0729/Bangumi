/*
 * @Author: czy0729
 * @Date: 2024-07-30 19:11:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 目录关键字筛选
 */
import { useState } from 'react'
import { Pressable } from 'react-native'
import { observer } from 'mobx-react'
import { Divider, Flex, getGridMetrics, Iconfont, Text, Touchable, useLayoutSize } from '@components'
import { ItemSetting } from '@_'
import { _ } from '@stores'
import { stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { FILTER_KEY_DS } from '../../ds'
import { LABEL_SIZE, memoStyles } from './styles'

import type { Props } from './types'

const Chip = observer(function Chip({ $, item, active, width }: Props) {
  const [label, count] = item
  const styles = memoStyles()
  const handlePress = useStableFn(() => $.setKeyword(label))

  return (
    <Pressable
      style={stl(styles.chip, { width }, active && styles.selected)}
      hitSlop={_.sm / 2}
      accessibilityRole='radio'
      accessibilityState={{ checked: active }}
      onPress={handlePress}
    >
      <Text
        type={active ? 'main' : 'desc'}
        size={LABEL_SIZE}
        align='center'
        bold={active}
        noWrap
        numberOfLines={1}
        ellipsizeMode='tail'
      >
        {label}
      </Text>
      {count !== undefined && (
        <Text type={active ? 'main' : 'sub'} size={11}>
          {count}
        </Text>
      )}
    </Pressable>
  )
})

function FilterKey({ $ }: Pick<Props, '$'>) {
  const { width, handleLayout } = useLayoutSize()
  const [expanded, setExpanded] = useState(false)
  const handleExpand = useStableFn(() => setExpanded(prev => !prev))
  const handleReset = useStableFn(() => $.setKeyword(FILTER_KEY_DS[0][0]))
  const keyword = $.pendingKeyword.get() ?? $.state.filterKey
  const fontSize = LABEL_SIZE + _.fontSizeAdjust + _.device(0, _.padIncrease)
  const { columns, itemWidth } = getGridMetrics({
    width,
    minItemWidth: 4 * fontSize + _.sm * 2,
    maxColumns: FILTER_KEY_DS.length,
    gap: _.sm
  })
  const limit = columns * 2
  const items: Props['item'][] = [...FILTER_KEY_DS]
  const current = $.state.filterKey
  if (!items.some(([label]) => label === current)) items.splice(1, 0, [current])
  const canExpand = items.length > limit
  if (canExpand && !expanded && limit) {
    const pinned = [...new Set([current, keyword])]
      .map(label => items.findIndex(([item]) => item === label))
      .filter(index => index >= limit)
      .slice(-limit)
      .map(index => items[index])
    const visible = items.slice(0, limit)
    pinned.forEach((item, index) => {
      visible[limit - pinned.length + index] = item
    })
    items.splice(0, items.length, ...visible)
  }

  return (
    <>
      <ItemSetting
        hd='关键字'
        ft={
          <Flex>
            {keyword !== FILTER_KEY_DS[0][0] && (
              <Touchable style={_.mr.lg} hitSlop={8} accessibilityRole='button' onPress={handleReset}>
                <Text type='main' size={LABEL_SIZE}>
                  重置
                </Text>
              </Touchable>
            )}
            {canExpand && (
              <Touchable
                hitSlop={8}
                accessibilityRole='button'
                accessibilityLabel={expanded ? '收起关键字' : '展开关键字'}
                accessibilityState={{ expanded }}
                onPress={handleExpand}
              >
                <Flex>
                  <Text type='sub' size={12}>
                    {expanded ? '收起' : '展开'}
                  </Text>
                  <Iconfont
                    name={expanded ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
                    size={16}
                    color={_.colorSub}
                  />
                </Flex>
              </Touchable>
            )}
          </Flex>
        }
      />
      <Flex style={memoStyles().chips} wrap='wrap' align='stretch' onLayout={handleLayout}>
        {!!width &&
          items.map(item => (
            <Chip key={item[0]} $={$} item={item} active={item[0] === keyword} width={itemWidth} />
          ))}
      </Flex>
      <Divider />
    </>
  )
}

export default observer(FilterKey)
