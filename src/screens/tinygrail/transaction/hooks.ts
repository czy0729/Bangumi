/*
 * @Author: czy0729
 * @Date: 2025-03-04 19:18:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:36:52
 */
import { useInitStore } from '@stores'
import { useRunAfter } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 圣杯广场发布页面逻辑 */
export function useTinygrailTransactionPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { $ } = context

  useRunAfter(() => {
    $.init()
  })

  return context
}
