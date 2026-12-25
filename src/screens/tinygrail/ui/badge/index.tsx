/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 *
 * 小圣杯数值徽标
 */
import { Fragment } from 'react'
import { StyleSheet, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { computedLineHeight } from '@components/text/utils'
import { stl } from '@utils'
import InlineDivider from '../divider'
import { BADGE } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'
import type { StyleProp, TextStyle, ViewStyle } from 'react-native'

function Badge({
  tone = 'neutral',
  size = BADGE.size,
  lineHeight = BADGE.lineHeight,
  children,
  icon,
  items,
  style
}: Props) {
  const styles = memoStyles()
  const background = {
    neutral: styles.neutralBg,
    gold: styles.goldBg,
    blue: styles.blueBg,
    share: styles.shareBg,
    asset: styles.assetBg,
    danger: styles.dangerBg
  }[tone]
  const { color, ...containerStyle } = (StyleSheet.flatten(style) || {}) as TextStyle
  const labelStyle = stl(styles.label, styles[tone], color && { color })
  const container = stl(
    styles.pill,
    { height: computedLineHeight(size, lineHeight) },
    background,
    containerStyle as ViewStyle
  ) as StyleProp<ViewStyle>

  if (items?.length) {
    return (
      <View style={container}>
        <Flex style={styles.group}>
          {items.map((item, index) => (
            <Fragment key={`${index}-${item}`}>
              {!!index && <InlineDivider />}
              <Text style={labelStyle} size={size} numberOfLines={1} bold>
                {item}
              </Text>
            </Fragment>
          ))}
        </Flex>
      </View>
    )
  }

  const label = children !== undefined && children !== null && children !== '' && (
    <Text style={labelStyle} size={size} numberOfLines={1} bold>
      {children}
    </Text>
  )

  return (
    <View style={container}>
      {icon ? (
        <Flex style={styles.group} align='center'>
          {icon}
          {label}
        </Flex>
      ) : (
        label
      )}
    </View>
  )
}

export default observer(Badge)
