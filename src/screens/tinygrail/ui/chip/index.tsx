/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:57:37
 *
 * 小圣杯统一筛选/排序/操作标签
 */
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { stl } from '@utils'
import { ICON, SPACE } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'

function GrailChip({
  title,
  active = false,
  tone = 'default',
  icon,
  suffixIcon,
  suffixIconSize = ICON.sm,
  suffixIconGap,
  suffix,
  count,
  style,
  disabled,
  accessibilityRole,
  accessibilityLabel,
  accessibilityState,
  onPress,
  onLongPress
}: Props) {
  const styles = memoStyles()
  const danger = active && tone === 'danger'
  const color = active
    ? (danger ? styles.activeDangerText.color : styles.activeText.color)
    : styles.secondary.color
  const hasTrailing = !!suffix || !!suffixIcon
  const contentStyle = stl(
    styles.chip,
    !!icon && styles.chipLeading,
    hasTrailing && styles.chipTrailing,
    active && (danger ? styles.activeDanger : styles.active),
    disabled && styles.disabled,
    style
  )
  const content = (
    <>
      {!!icon && <Iconfont style={styles.icon} name={icon} size={ICON.sm} color={color} />}
      <Text
        type='tinygrailPlain'
        style={active && (danger ? styles.activeDangerText : styles.activeText)}
        size={13}
        bold={active}
      >
        {title}
      </Text>
      {!!count && (
        <Text style={active ? styles.activeText : styles.secondary} size={11} lineHeight={13}>
          ({count})
        </Text>
      )}
      {suffix ??
        (!!suffixIcon && (
          <Iconfont
            style={stl(styles.icon, {
              width: suffixIconSize,
              height: suffixIconSize,
              lineHeight: suffixIconSize,
              marginLeft: suffixIconGap === undefined ? undefined : suffixIconGap - SPACE.inline
            })}
            name={suffixIcon}
            size={suffixIconSize}
            color={color}
          />
        ))}
    </>
  )

  if (!onPress && !onLongPress) {
    return <Flex style={contentStyle}>{content}</Flex>
  }

  return (
    <Touchable
      style={contentStyle}
      disabled={disabled}
      accessibilityRole={accessibilityRole ?? 'button'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      {content}
    </Touchable>
  )
}

export const GrailValueChip = observer(function GrailValueChip({
  title,
  accessibilityLabel,
  style
}: Pick<Props, 'title' | 'accessibilityLabel' | 'style'>) {
  const styles = memoStyles()
  return (
    <Flex style={stl(styles.value, style)} justify='center' pointerEvents='none'>
      <Text
        style={styles.valueText}
        type='tinygrailPlain'
        size={12}
        lineHeight={16}
        align='center'
        numberOfLines={1}
        adjustsFontSizeToFit
        accessibilityLabel={accessibilityLabel}
        bold
      >
        {title}
      </Text>
    </Flex>
  )
})

export default observer(GrailChip)
