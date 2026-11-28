/*
 * @Author: czy0729
 * @Date: 2026-11-29 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 10:00:00
 *
 * 工具栏: 设置菜单 (工具栏 / 加载 / 布局 / 收藏 / 分页)
 */
import { observer } from 'mobx-react'
import { ToolBar } from '@components'
import { _, useStore } from '@stores'
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from './ds'

import type { Ctx } from '../../types'

const COMPONENT = rc(PARENT, 'More')

/** 工具栏设置菜单 */
function More() {
  const { $ } = useStore<Ctx>(COMPONENT)

  return (
    <ToolBar.Popover
      data={$.toolBar}
      icon='md-more-vert'
      iconColor={_.colorDesc}
      iconSize={17}
      type='desc'
      transparent
      onSelect={$.onToolBar}
    />
  )
}

export default observer(More)
