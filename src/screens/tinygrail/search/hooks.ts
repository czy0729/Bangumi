/*
 * @Author: czy0729
 * @Date: 2024-11-19 16:30:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:35:36
 */
import { useInitStore } from '@stores'
import { usePageLifecycle } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 人物直达页面逻辑 */
export function useTinygrailSearchPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { id, $ } = context

  usePageLifecycle(
    {
      onEnterComplete: $.init,
      onLeave: $.unmount
    },
    id
  )

  return context
}
