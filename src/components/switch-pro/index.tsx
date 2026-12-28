/*
 * @Author: czy0729
 * @Date: 2020-06-24 22:32:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * iOS 旧样式开关
 */
import { memo } from 'react'
import { Component } from '../component'
import { useSwitchPro } from './hooks'
import Track from './track'

import type { Props as SwitchProProps } from './types'
export type { SwitchProProps }

export const SwitchPro = memo((props: SwitchProProps) => {
  const control = useSwitchPro(props)
  return (
    <Component id='component-switch-pro'>
      <Track {...props} {...control} />
    </Component>
  )
})

export default SwitchPro
