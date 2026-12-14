/*
 * @Author: czy0729
 * @Date: 2022-03-12 23:21:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 19:45:58
 *
 * 页面头部与右上角菜单 (网页入口 / 布局切换)
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2 } from '@components'
import { useStore } from '@stores'
import Right from './right'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()

  const handleHeaderRight = useCallback(() => <Right />, [])

  return <HeaderV2 title='搜索' hm={$.hm} headerRight={handleHeaderRight} />
}

export default observer(Header)
