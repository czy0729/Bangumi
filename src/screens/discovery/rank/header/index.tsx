/*
 * @Author: czy0729
 * @Date: 2022-03-12 23:08:29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 10:00:00
 *
 * 页面头部与右上角菜单 (工具栏设置在下方工具栏第一行末尾)
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2, HeaderV2Popover } from '@components'
import { useStore } from '@stores'
import { getSPAParams, open } from '@utils'
import { t } from '@utils/fetch'
import { TEXT_MENU_BROWSER, TEXT_MENU_SPA, URL_SPA } from '@constants'
import { COMPONENT, DATA } from './ds'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>(COMPONENT)

  const { url } = $

  const handleHeaderRight = useCallback(
    () => (
      <HeaderV2Popover
        data={DATA}
        onSelect={(title: string) => {
          if (title === TEXT_MENU_BROWSER) open(url)
          else if (title === TEXT_MENU_SPA) open(`${URL_SPA}/${getSPAParams('Rank')}`)

          t('排行榜.右上角菜单', {
            key: title
          })
        }}
      />
    ),
    [url]
  )

  return <HeaderV2 title='排行榜' hm={$.hm} headerRight={handleHeaderRight} />
}

export default observer(Header)
