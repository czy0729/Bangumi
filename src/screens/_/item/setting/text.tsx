/*
 * @Author: czy0729
 * @Date: 2026-12-30 19:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 设置文字与搜索高亮
 */
import { observer } from 'mobx-react'
import { Highlight } from '@components'
import { SETTING_TEXT } from './ds'
import { memoStyles } from './styles'

import type { SettingTextProps } from './types'

function SettingText({ role, tone, filter, children, ...props }: SettingTextProps) {
  const heading = role === 'heading' || role === 'subheading'
  const preset = SETTING_TEXT[role]
  return (
    <Highlight
      {...props}
      {...preset}
      type={tone === 'disabled' ? 'sub' : tone ?? preset.type}
      style={heading ? memoStyles().title : undefined}
      value={filter}
    >
      {children}
    </Highlight>
  )
}

export default observer(SettingText)
