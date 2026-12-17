/*
 * @Author: czy0729
 * @Date: 2024-03-04 19:09:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-02-07 07:56:44
 */
import { useInitStore } from '@stores'
import { hm } from '@utils/fetch'
import { usePageLifecycle } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 小圣杯页面逻辑 */
export function useTinygrailPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { id, $ } = context

  usePageLifecycle(
    {
      onEnterComplete() {
        $.init()

        hm('tinygrail', 'Tinygrail')
      }
    },
    id
  )

  return context
}
