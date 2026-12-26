/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 03:30:00
 *
 * 小圣杯统一输入框
 */
import React from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Input, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { ICON } from '../theme'
import { memoStyles } from './styles'

import type { InputInstance, Props } from './types'

const GrailInput: React.ForwardRefExoticComponent<
  Props & React.RefAttributes<InputInstance>
> = React.forwardRef<InputInstance, Props>(function GrailInput(
  {
    variant = 'field',
    icon,
    clearable,
    style,
    inputStyle,
    value,
    placeholderTextColor,
    onChangeText,
    ...rest
  }: Props,
  ref: React.Ref<InputInstance>
) {
  const styles = memoStyles()
  const isSearch = variant === 'search'
  const iconName = icon ?? (isSearch ? 'md-search' : undefined)
  const showClear = clearable ?? isSearch

  return (
    <View style={stl(isSearch ? styles.search : styles.field, style)}>
      {!!iconName && (
        <Iconfont name={iconName} size={ICON.sm} color={styles.secondary.color} />
      )}
      <View style={styles.inputWrap}>
        <Input
          {...rest}
          ref={ref}
          inputStyle={stl(isSearch ? styles.searchInput : styles.fieldInput, inputStyle)}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={placeholderTextColor ?? styles.secondary.color}
          selectionColor={rest.selectionColor ?? _.colorTinygrailPrimary}
          cursorColor={rest.cursorColor ?? _.colorTinygrailPrimary}
          clearButtonMode='never'
        />
      </View>
      {showClear && !!value && (
        <Touchable
          style={styles.clear}
          hitSlop={8}
          accessibilityLabel='清空输入'
          onPress={() => onChangeText?.('')}
        >
          <Iconfont name='md-close' size={ICON.sm} color={styles.secondary.color} />
        </Touchable>
      )}
    </View>
  )
})

export default observer(GrailInput)
