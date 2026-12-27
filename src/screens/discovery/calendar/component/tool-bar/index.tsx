/*
 * @Author: czy0729
 * @Date: 2024-03-16 04:01:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 放送筛选与设置工具栏
 */
import { observer } from 'mobx-react'
import { ToolBar as ToolBarComp } from '@components'
import { useStore } from '@stores'
import More from './more'
import OnAir from './onair'
import { styles } from './styles'

import type { Ctx } from '../../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()

  const { adapt, tag, origin, singleDay } = $.state

  return (
    <ToolBarComp style={singleDay ? styles.singleDay : styles.toolBar}>
      <OnAir adapt={adapt} tag={tag} origin={origin} />
      <More />
    </ToolBarComp>
  )
}

export default observer(ToolBar)
