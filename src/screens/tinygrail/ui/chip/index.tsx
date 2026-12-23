/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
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
  const color = active ? styles.activeText.color : styles.secondary.color
  const hasTrailing = !!suffix || !!suffixIcon
  const contentStyle = stl(
    styles.chip,
    !!icon && styles.chipLeading,
    hasTrailing && styles.chipTrailing,
    active && styles.active,
    disabled && styles.disabled,
    style
  )
  const content = (
    <>
      {!!icon && <Iconfont style={styles.icon} name={icon} size={ICON.sm} color={color} />}
      <Text type='tinygrailPlain' style={active && styles.activeText} size={13} bold={active}>
        {title}
      </Text>
      {!!count && (
        <Text style={styles.secondary} size={11} lineHeight={13}>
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

export default observer(GrailChip)
