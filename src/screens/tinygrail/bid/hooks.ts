/*
 * @Author: czy0729
 * @Date: 2024-11-19 07:30:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:32:33
 */
import { useInitStore } from '@stores'
import { usePageLifecycle } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 我的委托页面逻辑 */
export function useTinygrailBidPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { id, $ } = context

  usePageLifecycle(
    {
      onEnterComplete() {
        $.init()
      }
    },
    id
  )

  return context
}
