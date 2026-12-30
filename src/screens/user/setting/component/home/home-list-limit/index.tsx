/*
 * @Author: czy0729
 * @Date: 2024-04-24 09:25:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { observer } from 'mobx-react'
import { ItemSetting } from '@_'
import { systemStore } from '@stores'
import { TEXTS } from '../ds'
import { IconListCount } from '../../icons'

import type { WithFilterProps } from '../../../types'

/** 列表显示最大收藏数 */
function HomeListLimit({ filter }: WithFilterProps) {
  return (
    <ItemSetting
      icon={<IconListCount />}
      ft={systemStore.advance ? '当前 300 项' : '当前 100 项'}
      information={systemStore.advance ? '普通用户 100，网页版 25' : '高级用户 300，网页版 25'}
      filter={filter}
      {...TEXTS.homeListLimit}
    />
  )
}

export default observer(HomeListLimit)
