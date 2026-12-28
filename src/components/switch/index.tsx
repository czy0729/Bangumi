/*
 * @Author: czy0729
 * @Date: 2019-12-13 11:22:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { memo } from 'react'
import { Switch as RNSwitch } from 'react-native'
import { useSwitch } from './hooks'

import type { NativeSwitchProps, Props as SwitchProps } from './types'
export type { SwitchProps }

/** 开关 */
export const Switch = memo((props: NativeSwitchProps) => {
  const { checked, disabled, busy, onChange } = useSwitch(props)
  return (
    <RNSwitch
      style={props.style}
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityHint={props.accessibilityHint}
      accessibilityState={{ checked, disabled, busy }}
      hitSlop={{ top: 8, bottom: 8, left: 0, right: 0 }}
      value={checked}
      disabled={disabled}
      ios_backgroundColor={props.color}
      trackColor={props.trackColor}
      onValueChange={onChange}
    />
  )
})

export default Switch
