/*
 * @Author: czy0729
 * @Date: 2024-04-26 05:09:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:33:44
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { URL_DEV } from '@constants'
import { IconMap } from '../../icons'
import { TEXTS } from '../ds'

import type { Props } from './types'

/** 开发状况 */
function Roadmap({ navigation, filter, setFalse }: Props) {
  return (
    <ItemSetting
      icon={<IconMap />}
      arrow
      arrowIcon='md-open-in-new'
      highlight
      filter={filter}
      onPress={() => {
        setFalse()
        setTimeout(() => {
          navigation.push('WebBrowser', {
            url: URL_DEV,
            title: '当前开发中'
          })
        }, 240)

        t('设置.跳转', {
          title: '当前开发中',
          to: 'Notion'
        })
      }}
      {...TEXTS.notion}
    >
      <Heatmap id='设置.跳转' to='Notion' alias='当前开发中' />
    </ItemSetting>
  )
}

export default observer(Roadmap)
