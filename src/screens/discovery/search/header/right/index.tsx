/*
 * @Author: czy0729
 * @Date: 2026-12-14 19:45:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 21:22:27
 *
 * 搜索页右上角菜单 (网页入口 / 繁转简 / 布局切换)
 */
import { useCallback, useMemo } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2Popover } from '@components'
import { IconLayout } from '@_'
import { _, systemStore, useStore } from '@stores'
import { open } from '@utils'
import { t } from '@utils/fetch'
import { TEXT_MENU_BROWSER, TEXT_MENU_LAYOUT, TEXT_MENU_SPLIT } from '@constants'
import T2S from '../t2s'
import { DATA } from './ds'

import type { Ctx } from '../../types'

function Right() {
  const { $ } = useStore<Ctx>()
  const { s2t } = systemStore.setting
  const { isList, isUser, isCatalog, toolBar } = $

  // 用户 / 目录不展示结果列表
  const showLayout = !isUser && !isCatalog
  const data = useMemo(
    () => (s2t && showLayout ? ([...DATA, TEXT_MENU_SPLIT, ...toolBar] as const) : DATA),
    [s2t, showLayout, toolBar]
  )

  const handleSelect = useCallback(
    (title: string) => {
      if (title === TEXT_MENU_SPLIT) return

      if (title === TEXT_MENU_BROWSER) {
        open($.url)
      } else if (title.includes(TEXT_MENU_LAYOUT)) {
        $.switchLayout()
      }

      t('搜索.右上角菜单', {
        key: title
      })
    },
    [$]
  )

  return (
    <>
      <T2S />
      {!s2t && showLayout && <IconLayout style={_.mr.xs} list={isList} onPress={$.switchLayout} />}
      <HeaderV2Popover data={data} onSelect={handleSelect} />
    </>
  )
}

export default observer(Right)
