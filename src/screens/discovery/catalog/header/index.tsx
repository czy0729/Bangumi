/*
 * @Author: czy0729
 * @Date: 2023-04-11 15:43:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-11 12:00:00
 *
 * 页面头部与右上角菜单
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { HeaderV2, HeaderV2Popover } from '@components'
import { IconHeader } from '@_'
import { _, useStore } from '@stores'
import { getSPAParams, open } from '@utils'
import { t } from '@utils/fetch'
import useStableFn from '@utils/hooks/useStableFn'
import {
  HOST,
  TEXT_MENU_BROWSER,
  TEXT_MENU_INFORMATION,
  TEXT_MENU_SPA,
  TEXT_UPDATE_CATALOGS,
  URL_SPA
} from '@constants'
import { DATA, HM } from './ds'

import type { Ctx } from '../types'

function Header() {
  const { navigation } = useStore<Ctx>()

  const handleSelect = useStableFn((title?: string) => {
    if (title === TEXT_MENU_BROWSER) {
      open(`${HOST}/index/browser?orderby=collect`)
    } else if (title === TEXT_MENU_SPA) {
      open(`${URL_SPA}/${getSPAParams('Catalog')}`)
    } else if (title === TEXT_MENU_INFORMATION) {
      navigation.push('Information', {
        title: '目录整合',
        message: [
          '整合内容均为作者提前对热门目录的前一千页，进行了清洗无意义垃圾内容、提取标题关键字、类型分类合并等操作后得到的结果。',
          '目录设置提供常用关键字。自定义关键字请点击工具栏的搜索图标，选择目录类型后输入关键字搜索。',
          `通常半年会更新一次，最后一次更新时间为${TEXT_UPDATE_CATALOGS}。`
        ] as const
      })
    } else {
      return
    }

    t('目录.右上角菜单', { key: title })
  })

  const handleCatalogs = useStableFn(() => navigation.push('Catalogs'))
  const handleHeaderRight = useCallback(
    () => (
      <>
        <IconHeader
          style={_.mr.xs}
          name='md-person-outline'
          color={_.colorDesc}
          onPress={handleCatalogs}
        />
        <HeaderV2Popover data={DATA} onSelect={handleSelect} />
      </>
    ),
    [handleCatalogs, handleSelect]
  )

  return <HeaderV2 title='目录' hm={HM} headerRight={handleHeaderRight} />
}

export default observer(Header)
