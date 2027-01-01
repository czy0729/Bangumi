/*
 * @Author: czy0729
 * @Date: 2019-10-03 21:22:29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:56:28
 *
 * 小圣杯工具栏: 等级筛选与排序选项
 */
import { useMemo } from 'react'
import { ScrollView, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { Popover } from '@_'
import { _ } from '@stores'
import { scrollToX, stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { FROZEN_FN, SCROLL_VIEW_RESET_PROPS } from '@constants'
import GrailChip from '../chip'
import GrailDivider from '../divider/vertical'
import { ICON, SPACE } from '../theme'
import SortStrip from '../sort-strip'
import { memoStyles } from './styles'

import type { Props } from './types'

function GrailToolBar({
  style,
  variant,
  data = [],
  sort,
  level,
  levelMap = {},
  direction,
  sortInMenu,
  renderLeft,
  renderRight,
  onSortPress = FROZEN_FN,
  onSortLongPress = FROZEN_FN,
  onLevelSelect = FROZEN_FN
}: Props) {
  const sum = Object.keys(levelMap).reduce((total, level) => total + levelMap[level], 0)

  const memoDS = useMemo(() => {
    const list = [`全部 (${sum})`]
    if (sortInMenu) {
      data.forEach(item => {
        list.push(`${item.label}降序${sort === item.value ? ' ✓' : ''}`)
      })
    }
    Object.keys(levelMap)
      .filter(lv => /^\d+$/.test(lv))
      .reverse()
      .forEach(lv => {
        list.push(`${lv === '0' ? 'ST' : `lv${lv}`} (${levelMap[lv]})`)
      })
    return list
  }, [data, levelMap, sort, sortInMenu, sum])

  const handleSelect = useStableFn((title: string) => {
    if (sortInMenu) {
      const sortItem = data.find(item => title.startsWith(`${item.label}降序`))
      if (sortItem) {
        onSortPress(sortItem.value)
        return
      }
    }
    const lv = title.split(' ')[0]
    onLevelSelect(lv === '全部' ? '' : lv === 'ST' ? '0' : lv.replace('lv', ''))
  })

  const styles = memoStyles()
  const accent = variant === 'accent'
  const levelText = level == null || level === '' ? '' : String(level)
  const label = levelText ? (levelText === '0' ? 'ST' : `lv${levelText}`) : '全部'
  const count = levelMap[levelText]

  return (
    <Flex style={stl(styles.container, style)}>
      {renderLeft}
      <Popover data={memoDS} onSelect={handleSelect}>
        {accent ? (
          <View style={styles.filterTouch}>
            <GrailChip
              style={styles.filterChip}
              title={label}
              tone='filter'
              active={!!level || (!!sortInMenu && !!sort)}
              icon={sortInMenu && sort ? 'md-sort' : undefined}
              count={!!level && !!count ? count : undefined}
              suffixIcon='md-keyboard-arrow-down'
              suffixIconSize={ICON.md}
              suffixIconGap={SPACE.micro}
            />
          </View>
        ) : (
          <Flex style={styles.item} justify='center'>
            <Iconfont
              name='md-filter-list'
              size={16}
              color={level ? _.colorAsk : _.colorTinygrailText}
            />
            <Text style={_.ml.xs} size={13} type={level ? 'ask' : 'tinygrailText'}>
              {label}
              {count ? ` (${count})` : ''}
            </Text>
          </Flex>
        )}
      </Popover>
      {renderRight}
      {!!data.length && accent && !sortInMenu && (
        <>
          <GrailDivider style={styles.divider} />
          <SortStrip
            data={data}
            sort={sort}
            direction={direction}
            onSortPress={onSortPress}
            onSortLongPress={onSortLongPress}
          />
        </>
      )}
      {!!data.length && !accent && (
        <ScrollView
          ref={scrollView => {
            scrollToX(scrollView, data, sort, {
              width: 52,
              minIndex: 5,
              getter: item => item.value
            })
          }}
          contentContainerStyle={styles.contentContainerStyle}
          horizontal
          {...SCROLL_VIEW_RESET_PROPS}
        >
          {data.map(item => {
            const isActive = sort === item.value

            return (
              <Touchable
                key={item.label}
                withoutFeedback
                onPress={() => onSortPress(item.value)}
                onLongPress={onSortLongPress}
              >
                <Flex style={styles.item} justify='center'>
                  <Text type={isActive ? 'warning' : 'tinygrailText'} size={13} bold={isActive}>
                    {item.label}
                  </Text>
                  {isActive && !!direction && (
                    <Iconfont
                      style={_.mr._xs}
                      name={`md-arrow-drop-${direction}`}
                      color={_.colorWarning}
                    />
                  )}
                </Flex>
              </Touchable>
            )
          })}
        </ScrollView>
      )}
    </Flex>
  )
}

export default observer(GrailToolBar)
