/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 带独立帮助与状态的开关设置行
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Highlight, Iconfont, Text, Touchable } from '@components'
import { stl } from '@utils'
import { syncS2T } from '@utils/async'
import { IOS } from '@constants'
import { useSwitchRow } from './hooks'
import { memoStyles } from './styles'

import type { Props } from './types'

function SwitchRow(props: Props) {
  const {
    contentStyle,
    icon,
    hd,
    hdSize,
    ft,
    information,
    informationStyle,
    informationType,
    filter,
    sub,
    switchStatus,
    switchError,
    children,
    onInfoPress
  } = props
  const { stacked, handleLayout, handleTailLayout } = useSwitchRow(props)
  const styles = memoStyles()

  return (
    <View style={stl(styles.item, contentStyle, sub && styles.sub)}>
      <Flex
        style={styles.main}
        direction={stacked ? 'column' : 'row'}
        align={stacked ? 'stretch' : 'center'}
        onLayout={handleLayout}
      >
        <Flex style={!stacked && styles.text} align='start'>
          {!!icon && (
            <View
              style={styles.icon}
              aria-hidden
              accessibilityElementsHidden
              importantForAccessibility='no-hide-descendants'
            >
              {icon}
            </View>
          )}
          <Flex.Item style={styles.text}>
            <View
              aria-hidden
              accessibilityElementsHidden
              importantForAccessibility='no-hide-descendants'
            >
              <Highlight type='title' size={hdSize} bold={!IOS} value={filter} allowFontScaling>
                {hd}
              </Highlight>
            </View>
            {!!information && (
              <View style={stl(styles.information, informationStyle)}>
                <Highlight type={informationType} size={13} value={filter} allowFontScaling>
                  {information}
                </Highlight>
              </View>
            )}
            <View accessibilityLiveRegion='polite'>
              {!!switchStatus && (
                <Text style={styles.information} type='desc' size={13} allowFontScaling>
                  {switchStatus}
                </Text>
              )}
              {!!switchError && (
                <Text style={styles.information} type='danger' size={13} allowFontScaling>
                  {switchError}
                </Text>
              )}
            </View>
          </Flex.Item>
        </Flex>
        <Flex style={styles.actions} justify={stacked && onInfoPress ? 'between' : 'end'}>
          {!!onInfoPress && (
            <Touchable
              style={stacked ? styles.helpText : styles.help}
              accessibilityRole='button'
              accessibilityLabel={syncS2T(`查看${typeof hd === 'string' ? hd : ''}说明`)}
              hitSlop={0}
              onPress={onInfoPress}
            >
              {stacked ? (
                <Text type='primary' size={13} allowFontScaling>
                  查看说明
                </Text>
              ) : (
                <Iconfont name='md-info-outline' size={20} />
              )}
            </Touchable>
          )}
          <View style={styles.tail} onLayout={handleTailLayout}>
            {ft}
          </View>
        </Flex>
      </Flex>
      {children}
    </View>
  )
}

export default observer(SwitchRow)
