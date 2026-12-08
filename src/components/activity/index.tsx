/*
 * @Author: czy0729
 * @Date: 2020-07-10 09:46:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 04:40:57
 */
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { ActivityIndicator } from '../activity-indicator'

import type { Props as ActivityProps } from './types'
export type { ActivityProps }

/** 加载指示器 */
export const Activity = observer(({ size = 'small', toast = false, color }: ActivityProps) => {
  return (
    <ActivityIndicator
      size={size}
      toast={toast}
      color={color || _.select(_.colorSub, _.colorDesc)}
    />
  )
})

export default Activity
