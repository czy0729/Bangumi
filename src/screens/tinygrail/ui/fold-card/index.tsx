/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 07:00:00
 *
 * 折叠渐变卡片
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, LinearGradient, Text, Touchable } from '@components'
import { ICON } from '../theme'
import { headerGradient, memoStyles } from './styles'

import type { Props } from './types'

function GrailFoldCard({
  title,
  summary,
  extra,
  expanded,
  onPress,
  children,
  footer,
  style,
  onLayout
}: Props) {
  const styles = memoStyles()
  return (
    <View style={[styles.section, style]} onLayout={onLayout}>
      <View style={styles.card}>
        <LinearGradient {...headerGradient(expanded)}>
          <Touchable
            style={styles.header}
            accessibilityRole='button'
            accessibilityState={{ expanded }}
            onPress={onPress}
          >
            <Text style={styles.title} size={16} lineHeight={22} bold numberOfLines={1}>
              {title}
            </Text>
            {!!summary && (
              <Text style={styles.summary} size={12} lineHeight={18} numberOfLines={1}>
                {summary}
              </Text>
            )}
            {!summary && <View style={styles.summary} />}
            {extra}
            <Iconfont
              name={expanded ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
              color={styles.secondary.color}
              size={ICON.md}
            />
          </Touchable>
        </LinearGradient>
        {expanded && <View style={styles.panel}>{children}</View>}
      </View>
      {footer}
    </View>
  )
}

export default observer(GrailFoldCard)
