/*
 * @Author: czy0729
 * @Date: 2024-11-19 07:30:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:32:21
 */
import { useInitStore } from '@stores'
import { useRunAfter } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 低价股页面逻辑 */
export function useTinygrailAdvanceStatePage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { $ } = context

  useRunAfter(() => {
    $.init()
  })

  return context
}
