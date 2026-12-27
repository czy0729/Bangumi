/*
 * @Author: czy0729
 * @Date: 2024-11-19 18:58:46
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 前百首富页面初始化
 */
import { useInitStore } from '@stores'
import { t } from '@utils/fetch'
import { useRunAfter, useStableFn } from '@utils/hooks'
import store from './store'

import type { NavigationProps } from '@types'
import type { Ctx } from './types'

export function useTinygrailTreeRichPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  useRunAfter(() => {
    context.$.init()
  })
  const handleMyAssets = useStableFn(() => {
    context.navigation.push('TinygrailTree')
    t('前百首富.跳转', { to: 'TinygrailTree' })
  })
  return { ...context, handleMyAssets }
}
