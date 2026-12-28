/*
 * @Author: czy0729
 * @Date: 2022-06-05 11:48:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 关联系列年份筛选
 */
import { useState } from 'react'
import { Pressable } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, getGridMetrics, Iconfont, Text, Touchable, useLayoutSize } from '@components'
import { ItemSetting } from '@_'
import { _ } from '@stores'
import { stl } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { DATA_AIRTIME } from '@constants'
import { LABEL_SIZE, memoStyles } from './styles'

import type { Props } from './types'

const Chip = observer(function Chip({ $, title, active, width }: Props) {
  const styles = memoStyles()
  const handlePress = useStableFn(() => $.onAirtimeSelect(title))
  return (
    <Pressable
      style={stl(styles.year, { width }, active && styles.selected)}
      hitSlop={_.sm / 2}
      accessibilityRole='radio'
      accessibilityState={{ checked: active }}
      onPress={handlePress}
    >
      <Text type={active ? 'main' : 'desc'} size={LABEL_SIZE} bold={active}>
        {title}
      </Text>
    </Pressable>
  )
})

function Year({ $ }: Pick<Props, '$'>) {
  const { width, handleLayout } = useLayoutSize()
  const [expanded, setExpanded] = useState(false)
  const handleExpand = useStableFn(() => setExpanded(prev => !prev))
  const handleReset = useStableFn(() => $.onAirtimeSelect('全部'))
  const airtime = $.pendingAirtime.get() ?? $.state.airtime
  const selected = airtime || '全部'
  const fontSize = LABEL_SIZE + _.fontSizeAdjust + _.device(0, _.padIncrease)
  const { columns, itemWidth } = getGridMetrics({
    width,
    minItemWidth: 3 * fontSize + _.sm * 2,
    maxColumns: DATA_AIRTIME.length,
    gap: _.sm
  })
  const limit = columns * 2
  const years = expanded ? DATA_AIRTIME : DATA_AIRTIME.slice(0, limit)
  if (!expanded && limit && !years.includes(selected)) years[limit - 1] = selected

  return (
    <>
      <ItemSetting
        hd='年份'
        ft={
          <Flex>
            {!!airtime && (
              <Touchable style={_.mr.lg} hitSlop={8} accessibilityRole='button' onPress={handleReset}>
                <Text type='main' size={LABEL_SIZE}>
                  重置
                </Text>
              </Touchable>
            )}
            {DATA_AIRTIME.length > limit && (
              <Touchable
                hitSlop={8}
                accessibilityRole='button'
                accessibilityLabel={expanded ? '收起年份' : '展开年份'}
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
      <Flex style={memoStyles().years} wrap='wrap' align='stretch' onLayout={handleLayout}>
        {!!width &&
          years.map(title => (
            <Chip key={title} $={$} title={title} active={title === selected} width={itemWidth} />
          ))}
      </Flex>
    </>
  )
}

export default observer(Year)
