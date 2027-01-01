/*
 * @Author: czy0729
 * @Date: 2022-03-11 21:51:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 *
 * 索引头部与网页入口
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2, HeaderV2Popover } from '@components'
import { useStore } from '@stores'
import { getSPAParams, open } from '@utils'
import { t } from '@utils/fetch'
import useStableFn from '@utils/hooks/useStableFn'
import { TEXT_MENU_BROWSER, TEXT_MENU_SPA, URL_SPA } from '@constants'
import { DATA } from './ds'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()
  const handleSelect = useStableFn((title: string) => {
    if (title === TEXT_MENU_BROWSER) {
      open($.url)
    } else if (title === TEXT_MENU_SPA) {
      open(`${URL_SPA}/${getSPAParams('Browser')}`)
    }

    t('索引.右上角菜单', { key: title })
  })
  const handleHeaderRight = useCallback(
    () => <HeaderV2Popover data={DATA} onSelect={handleSelect} />,
    [handleSelect]
  )

  return <HeaderV2 title='索引' hm={$.hm} headerRight={handleHeaderRight} />
}

export default observer(Header)
