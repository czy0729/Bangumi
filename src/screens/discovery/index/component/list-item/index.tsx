/*
 * @Author: czy0729
 * @Date: 2019-05-29 04:03:46
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-21 21:20:56
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import ListItem from './list-item'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

function ListItemWrap({ style, index, type = 'anime' }: Props) {
  const { $ } = useStore<Ctx>()

  if ($.state.dragging) return null

  // store 层负责稳定引用: 内容不变不重渲染, 内容变化仍会正常刷新
  const list = $.randomHomeList(type)
  if (!list.length) return null

  return (
    <ListItem
      styles={memoStyles()}
      style={style}
      index={index}
      type={type}
      list={list}
      friendsChannel={$.friendsChannel(type)}
    />
  )
}

export default observer(ListItemWrap)
