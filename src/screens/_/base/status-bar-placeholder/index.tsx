/*
 * @Author: czy0729
 * @Date: 2019-04-14 14:15:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-19 20:28:19
 */
import { observer } from 'mobx-react'
import { Component } from '@components'
import { stl } from '@utils'
import { useInsets } from '@utils/hooks'
import { WSA } from '@constants'

import type { Props as StatusBarPlaceholderProps } from './types'
export type { StatusBarPlaceholderProps }

/** 状态栏高度占位 */
export const StatusBarPlaceholder = observer(({ style }: StatusBarPlaceholderProps) => {
  const { statusBarHeight } = useInsets()

  if (WSA) return null

  return (
    <Component
      id='base-status-bar-placeholder'
      style={stl(
        {
          height: statusBarHeight
        },
        style
      )}
    />
  )
})

export default StatusBarPlaceholder
