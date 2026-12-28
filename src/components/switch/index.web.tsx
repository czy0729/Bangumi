/*
 * @Author: czy0729
 * @Date: 2024-08-05 21:57:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * Web 受控开关，键盘激活交由原生按钮处理
 */
import { StyleSheet, View } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { Component } from '../component'
import { useSwitch } from './hooks'
import { usePointer } from './usePointer.web'
import { geometry } from './utils'
import './styles.web.scss'

import type { ComponentType, CSSProperties } from 'react'
import type { Props as SwitchProps, WebSwitchProps } from './types'
export type { SwitchProps }

export const WebSwitch = observer((props: WebSwitchProps) => {
  const control = useSwitch(props)
  const { checked, busy, disabled } = control
  const size = geometry(props.width, props.height)
  const handlers = usePointer(control, size, props.testID)
  const { backgroundActive, backgroundInactive, circleColorActive, circleColorInactive } = props
  const style = {
    color: _.colorDesc,
    '--switch-travel': `${size.travel}px`,
    '--switch-border': _.colorSub,
    '--switch-on': typeof backgroundActive === 'string' ? backgroundActive : _.colorSuccess,
    '--switch-off':
      typeof backgroundInactive === 'string'
        ? backgroundInactive
        : _.select(_.colorBorder, _._colorDarkModeLevel2),
    '--switch-thumb-on':
      typeof circleColorActive === 'string' ? circleColorActive : _.__colorPlain__,
    '--switch-thumb-off':
      typeof circleColorInactive === 'string' ? circleColorInactive : _.__colorPlain__
  }

  return (
    <Component id='component-switch-pro'>
      <View style={props.style}>
        <button
          {...handlers}
          className='web-switch'
          type='button'
          role='switch'
          aria-label={props.accessibilityLabel || '开关'}
          aria-description={props.accessibilityHint}
          aria-checked={checked}
          aria-busy={busy}
          disabled={disabled}
          data-testid={props.testID}
          style={style}
        >
          <span aria-hidden='true' style={{ width: size.width, height: size.height }}>
            <span
              style={{
                width: size.thumb,
                height: size.thumb,
                ...(StyleSheet.flatten(props.circleStyle) as CSSProperties)
              }}
            />
          </span>
        </button>
      </View>
    </Component>
  )
})

export const Switch: ComponentType<SwitchProps> = WebSwitch
export default Switch
