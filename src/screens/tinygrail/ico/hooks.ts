/*
 * @Author: czy0729
 * @Date: 2024-03-11 08:29:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:33:57
 */
import { useInitStore } from '@stores'
import { usePageLifecycle } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** ICO 榜单页面逻辑 */
export function useTinygrailICOPage(props: NavigationProps) {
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
