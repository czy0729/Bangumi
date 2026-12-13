/*
 * @Author: czy0729
 * @Date: 2022-03-12 23:08:29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 05:48:15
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
import { DATA } from './ds'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()

  const handleHeaderRight = useCallback(
    () => (
      <HeaderV2Popover
        data={DATA}
        onSelect={(title: string) => {
          // url 在点击时才读取, 避免它变化时重建整个 render prop
          if (title === TEXT_MENU_BROWSER) open($.url)
          else if (title === TEXT_MENU_SPA) open(`${URL_SPA}/${getSPAParams('Rank')}`)

          t('排行榜.右上角菜单', {
            key: title
          })
        }}
      />
    ),
    [$]
  )

  return <HeaderV2 title='排行榜' hm={$.hm} headerRight={handleHeaderRight} />
}

export default observer(Header)
