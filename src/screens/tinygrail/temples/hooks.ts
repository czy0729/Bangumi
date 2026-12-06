/*
 * @Author: czy0729
 * @Date: 2024-11-19 18:59:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:36:16
 */
import { useInitStore } from '@stores'
import { useMount } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 通天塔页面逻辑 */
export function useTinygrailTemplesPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { $ } = context

  useMount(() => {
    $.onHeaderRefresh()
  })

  return context
}
