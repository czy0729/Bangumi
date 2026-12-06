/*
 * @Author: czy0729
 * @Date: 2024-03-11 17:05:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:35:05
 */
import { useInitStore } from '@stores'
import { useRunAfter } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 番市首富页面逻辑 */
export function useTinygrailRichPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { $ } = context

  useRunAfter(() => {
    $.init()
  })

  return context
}
