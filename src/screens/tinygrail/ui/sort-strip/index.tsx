/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 06:20:00
 *
 * 横向排序条 (两侧渐隐遮罩 + 选中项自动露出)
 */
import { ScrollView, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Flex, MaskGradient, Text, Touchable } from '@components'
import { useMask } from '@components/scroll-view/mask'
import { _ } from '@stores'
import { SCROLL_VIEW_RESET_PROPS } from '@constants'
import GrailChip from '../chip'
import { useReveal } from '../hooks'
import { ICON, SPACE } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'

function SortStrip({ data, sort, direction, onSortPress, onSortLongPress }: Props) {
  const styles = memoStyles()
  const { scroll, onViewportLayout, onItemLayout } = useReveal(sort || '')
  const mask = useMask(_.colorTinygrailContainerRaw)

  return (
    <View style={styles.strip} onLayout={mask.handleLayout}>
      <ScrollView
        ref={scroll}
        horizontal
        contentContainerStyle={styles.content}
        onLayout={onViewportLayout}
        onScroll={mask.handleScroll}
        onContentSizeChange={mask.handleContentSizeChange}
        scrollEventThrottle={16}
        {...SCROLL_VIEW_RESET_PROPS}
      >
        {data.map(({ label, value }) => {
          const selected = sort === value
          return (
            <View key={value} onLayout={event => onItemLayout(value, event, selected)}>
              <Touchable
                style={styles.touch}
                withoutFeedback
                accessibilityRole='button'
                accessibilityState={{ selected }}
                accessibilityLabel={
                  selected && direction ? `${label}，${direction === 'up' ? '升序' : '降序'}` : label
                }
                onPress={() => onSortPress(value)}
                onLongPress={onSortLongPress}
              >
                {selected ? (
                  <GrailChip
                    style={styles.selectedChip}
                    title={label}
                    suffix={
                      !!direction && (
                        <Svg width={ICON.sm} height={ICON.sm} viewBox='0 0 16 16'>
                          <Path
                            d={
                              direction === 'up'
                                ? 'M1.5 4H4 M1.5 8H6 M1.5 12H8 M12 13V3 M9 6L12 3 15 6'
                                : 'M1.5 4H8 M1.5 8H6 M1.5 12H4 M12 3V13 M9 10L12 13 15 10'
                            }
                            fill='none'
                            stroke={styles.label.color}
                            strokeWidth={1.4}
                            strokeLinecap='round'
                            strokeLinejoin='round'
                          />
                        </Svg>
                      )
                    }
                  />
                ) : (
                  <Flex style={styles.item} justify='center'>
                    <Text type='tinygrailPlain' style={styles.label} size={13}>
                      {label}
                    </Text>
                  </Flex>
                )}
              </Touchable>
            </View>
          )
        })}
      </ScrollView>
      <MaskGradient
        positionStyle={styles.fadeLeft}
        animatedStyle={mask.leftMaskStyle}
        colors={mask.maskColors}
        width={SPACE.wide}
      />
      <MaskGradient
        positionStyle={styles.fadeRight}
        animatedStyle={mask.rightMaskStyle}
        colors={mask.maskColors}
        width={SPACE.wide}
        reverse
      />
    </View>
  )
}

export default observer(SortStrip)
