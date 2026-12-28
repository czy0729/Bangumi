/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { memo } from 'react'
import { WebSwitch } from '../switch/index.web'
import { useSwitchPro } from './hooks'

import type { Props as SwitchProProps } from './types'
export type { SwitchProProps }

export const SwitchPro = memo((props: SwitchProProps) => {
  const control = useSwitchPro(props)
  return (
    <WebSwitch
      {...control}
      width={props.width}
      height={props.height}
      backgroundActive={props.backgroundActive}
      backgroundInactive={props.backgroundInactive}
      circleColorActive={props.circleColorActive}
      circleColorInactive={props.circleColorInactive}
      circleStyle={props.circleStyle}
    />
  )
})

export default SwitchPro
