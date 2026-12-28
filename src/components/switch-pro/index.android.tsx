/*
 * @Author: czy0729
 * @Date: 2023-12-29 22:09:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { Component } from '../component'
import { Switch } from '../switch'
import { useSwitchPro } from './hooks'

import type { Props as SwitchProProps } from './types'
export type { SwitchProProps }

export const SwitchPro = observer((props: SwitchProProps) => {
  const control = useSwitchPro(props)
  return (
    <Component id='component-switch-pro'>
      <Switch
        {...control}
        style={stl(control.style, { transform: [{ scale: 1 }] })}
        trackColor={{
          false: props.backgroundInactive ?? _.select('#e0e0e0', _._colorDarkModeLevel2),
          true: props.backgroundActive
        }}
      />
    </Component>
  )
})

export default SwitchPro
