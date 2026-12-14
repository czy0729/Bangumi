/*
 * @Author: czy0729
 * @Date: 2022-03-12 23:21:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 07:50:00
 *
 * 页面头部与右上角菜单 (网页入口 / 布局切换)
 */
import { useCallback, useMemo } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2, HeaderV2Popover } from '@components'
import { IconLayout } from '@_'
import { _, systemStore, useStore } from '@stores'
import { open } from '@utils'
import { t } from '@utils/fetch'
import { TEXT_MENU_BROWSER, TEXT_MENU_LAYOUT, TEXT_MENU_SPLIT } from '@constants'
import T2S from '../component/t2s'
import { DATA } from './ds'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()

  // 繁转简按钮占位时, 布局切换收进菜单
  const { s2t } = systemStore.setting
  const { isList, isUser, isCatalog, toolBar } = $

  // 用户 / 目录不展示结果列表
  const showLayout = !isUser && !isCatalog

  const memoData = useMemo(
    () => (s2t && showLayout ? ([...DATA, TEXT_MENU_SPLIT, ...toolBar] as const) : DATA),
    [showLayout, s2t, toolBar]
  )

  const handleHeaderRight = useCallback(
    () => (
      <>
        <T2S />
        {!s2t && showLayout && (
          <IconLayout style={_.mr.xs} list={isList} onPress={$.switchLayout} />
        )}
        <HeaderV2Popover
          data={memoData}
          onSelect={title => {
            if (title === TEXT_MENU_SPLIT) return

            if (title === TEXT_MENU_BROWSER) {
              open($.url)
            } else if (title.includes(TEXT_MENU_LAYOUT)) {
              $.switchLayout()
            }

            t('搜索.右上角菜单', {
              key: title
            })
          }}
        />
      </>
    ),
    [$, isList, memoData, showLayout, s2t]
  )

  return <HeaderV2 title='搜索' hm={$.hm} headerRight={handleHeaderRight} />
}

export default observer(Header)
