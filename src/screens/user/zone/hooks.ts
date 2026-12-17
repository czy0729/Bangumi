/*
 * @Author: czy0729
 * @Date: 2024-01-06 20:39:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-11-18 07:56:35
 */
import { uiStore, useInitStore } from '@stores'
import { usePageLifecycle } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 空间页面逻辑 */
export function useZonePage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { id, $ } = context

  usePageLifecycle(
    {
      onEnterComplete() {
        $.init()
      },
      onBlur() {
        $.resetRemarkModal()
        uiStore.closeAll()
      },
      onLeaveComplete() {
        $.setState({
          focused: false
        })
      }
    },
    id
  )

  return context
}
