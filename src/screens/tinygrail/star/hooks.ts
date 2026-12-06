/*
 * @Author: czy0729
 * @Date: 2024-03-09 05:13:27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:35:46
 */
import { useInitStore } from '@stores'
import { useRunAfter } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 通天塔页面逻辑 */
export function useTinygrailStarPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { $ } = context

  useRunAfter(() => {
    $.init()
  })

  return context
}
