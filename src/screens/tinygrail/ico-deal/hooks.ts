/*
 * @Author: czy0729
 * @Date: 2024-03-01 23:39:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:34:29
 */
import { useInitStore } from '@stores'
import { usePageLifecycle } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** ICO 详情页面逻辑 */
export function useTinygrailICODealPage(props: NavigationProps) {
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
