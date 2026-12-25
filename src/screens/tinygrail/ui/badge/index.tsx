/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 *
 * 小圣杯数值徽标
 */
import { Fragment } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { stl } from '@utils'
import InlineDivider from '../divider'
import { BADGE } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'
import type { StyleProp, ViewStyle } from 'react-native'

function Badge({
  tone = 'neutral',
  size = BADGE.size,
  lineHeight = BADGE.lineHeight,
  children,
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

  if (items?.length) {
    return (
      <View style={stl(styles.pill, background, style as StyleProp<ViewStyle>)}>
        <Flex style={styles.group}>
          {items.map((item, index) => (
            <Fragment key={`${index}-${item}`}>
              {!!index && <InlineDivider />}
              <Text
                style={stl(styles.label, styles[tone])}
                size={size}
                lineHeight={lineHeight}
                numberOfLines={1}
                bold
              >
                {item}
              </Text>
            </Fragment>
          ))}
        </Flex>
      </View>
    )
  }

  return (
    <Text
      style={stl(styles.badge, styles[tone], background, style)}
      size={size}
      lineHeight={lineHeight}
      numberOfLines={1}
      bold
    >
      {children}
    </Text>
  )
}

export default observer(Badge)
