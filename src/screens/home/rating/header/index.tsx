/*
 * @Author: czy0729
 * @Date: 2022-03-15 17:39:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-21 12:00:00
 *
 * 页面头部: 标题 + 好友筛选 + 浏览器查看菜单
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2, HeaderV2Popover } from '@components'
import { useStore } from '@stores'
import { getHeaderTitleSize, open } from '@utils'
import { t } from '@utils/fetch'
import { TEXT_MENU_BROWSER } from '@constants'
import Filter from '../component/filter'
import { DATA } from './ds'
import { styles } from './styles'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()

  const title = $.params?.name || '用户评分'

  const handleSelect = useCallback(
    (title: string) => {
      if (title === TEXT_MENU_BROWSER) {
        open($.url)

        t('用户评分.右上角菜单', {
          key: title
        })
      }
    },
    [$]
  )

  const handleHeaderRight = useCallback(
    () => (
      <>
        <Filter />
        <HeaderV2Popover data={DATA} onSelect={handleSelect} />
      </>
    ),
    [handleSelect]
  )

  return (
    <HeaderV2
      title={title}
      headerTitleSize={getHeaderTitleSize(title)}
      headerTitleAlign='left'
      headerTitleStyle={styles.headerTitleStyle}
      alias='用户评分'
      hm={$.hm}
      headerRight={handleHeaderRight}
    />
  )
}

export default observer(Header)
