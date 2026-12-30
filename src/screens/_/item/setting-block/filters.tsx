/*
 * @Author: czy0729
 * @Date: 2026-12-30 19:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 设置面板筛选分组与两行折叠
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, getGridMetrics, Iconfont, Touchable, useLayoutSize } from '@components'
import { _ } from '@stores'
import { syncS2T } from '@utils/async'
import useStableFn from '@utils/hooks/useStableFn'
import ItemSetting from '../setting'
import { SETTING_TEXT } from '../setting/ds'
import SettingText from '../setting/text'
import Chip from './chip'
import { memoStyles } from './styles'
import { getVisibleIndexes } from './utils'

import type { FiltersProps, SectionProps } from './types'

const Reset = observer(function Reset({ onReset }: Pick<SectionProps, 'onReset'>) {
  if (!onReset) return null
  return (
    <Touchable hitSlop={8} accessibilityRole='button' onPress={onReset}>
      <SettingText role='action'>重置</SettingText>
    </Touchable>
  )
})

export const Section = observer(function Section({ title, children, onReset }: SectionProps) {
  return (
    <>
      <ItemSetting hd={title} ft={<Reset onReset={onReset} />} />
      <View style={memoStyles().filters}>{children}</View>
    </>
  )
})

function Filters({
  title,
  sub,
  labels,
  counts,
  information,
  minChars = 4,
  selected,
  pinned,
  onSelect,
  onReset,
  children
}: FiltersProps) {
  const styles = memoStyles()
  const { width, handleLayout } = useLayoutSize()
  const [expanded, setExpanded] = useState(false)
  const handleExpand = useStableFn(() => setExpanded(prev => !prev))
  const fontSize = SETTING_TEXT.chip.size + _.fontSizeAdjust + _.device(0, _.padIncrease)
  const { columns, itemWidth } = getGridMetrics({
    width,
    minItemWidth: minChars * fontSize + _.sm * 2,
    maxColumns: labels.length,
    gap: _.sm
  })
  const limit = columns * 2
  const multiple = typeof selected !== 'number'
  const indexes = getVisibleIndexes(
    labels.length,
    expanded || multiple ? labels.length : limit,
    multiple ? -1 : selected,
    pinned
  )
  const action = expanded ? '收起' : '展开'
  const actions = (
    <Flex style={styles.actions}>
      <Reset onReset={onReset} />
      {!multiple && !!width && labels.length > limit && (
        <Touchable
          hitSlop={8}
          accessibilityRole='button'
          accessibilityLabel={syncS2T(`${action}${title}`)}
          accessibilityState={{ expanded }}
          onPress={handleExpand}
        >
          <Flex>
            <SettingText role='action'>
              {!expanded && sub ? `${action} (${labels.length - limit})` : action}
            </SettingText>
            <Iconfont
              name={expanded ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
              size={16}
              color={_.colorSub}
            />
          </Flex>
        </Touchable>
      )}
    </Flex>
  )
  const grid = (
    <Flex style={styles.chips} wrap='wrap' align='stretch' onLayout={handleLayout}>
      {!!width &&
        indexes.map(index => (
          <Chip
            key={index}
            group={title}
            index={index}
            title={labels[index]}
            count={counts?.[index]}
            singleLine={!!counts && !multiple}
            multiple={multiple}
            width={itemWidth}
            active={multiple ? selected.includes(index) : selected === index}
            onSelect={onSelect}
          />
        ))}
    </Flex>
  )
  if (sub) {
    return (
      <View>
        <Flex style={styles.filterHeading} justify='between'>
          <SettingText role='subheading'>{title}</SettingText>
          {actions}
          {children}
        </Flex>
        {grid}
      </View>
    )
  }
  return (
    <>
      <ItemSetting hd={title} information={information} ft={actions} />
      <View style={styles.filters}>{grid}</View>
      {children}
    </>
  )
}

export default observer(Filters)
