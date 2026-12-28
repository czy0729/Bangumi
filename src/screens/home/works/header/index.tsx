/*
 * @Author: czy0729
 * @Date: 2022-03-15 20:57:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-28 09:00:00
 *
 * 页面头部: 作品数量与网页入口
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2, HeaderV2Popover } from '@components'
import { useStore } from '@stores'
import { open } from '@utils'
import { t } from '@utils/fetch'
import useStableFn from '@utils/hooks/useStableFn'
import { TEXT_MENU_BROWSER } from '@constants'
import { DATA } from './ds'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()

  const { params, monoWorks } = $

  let title = params?.name ? `${params.name}的作品` : '更多作品'
  const { length } = monoWorks.list
  if (length) title += ` (${length})`

  const handleSelect = useStableFn((label?: string) => {
    if (label !== TEXT_MENU_BROWSER) return
    open($.url)
    t('作品.右上角菜单', { key: label })
  })

  const handleHeaderRight = useCallback(
    () => <HeaderV2Popover data={DATA} onSelect={handleSelect} />,
    [handleSelect]
  )

  return <HeaderV2 title={title} alias='作品' hm={$.hm} headerRight={handleHeaderRight} />
}

export default observer(Header)
