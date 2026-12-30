/*
 * @Author: czy0729
 * @Date: 2024-04-26 05:07:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:33:44
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting } from '@_'
import { useNavigation } from '@utils/hooks'
import { t } from '@utils/fetch'
import { URL_ZHINAN } from '@constants'
import { IconBook } from '../../icons'
import { TEXTS } from '../ds'

import type { Props } from './types'

/** 使用指南 */
function AppZhinan({ filter, setFalse }: Props) {
  const navigation = useNavigation()

  return (
    <ItemSetting
      icon={<IconBook />}
      arrow
      arrowIcon='md-open-in-new'
      highlight
      filter={filter}
      onPress={() => {
        t('设置.跳转', {
          title: '个人设置',
          to: 'Zhinan'
        })

        setFalse()
        setTimeout(() => {
          navigation.push('WebBrowser', {
            url: URL_ZHINAN,
            title: '使用指南'
          })
        }, 240)
      }}
      {...TEXTS.zhinan}
    >
      <Heatmap id='设置.跳转' to='Zhinan' alias='个人设置' />
    </ItemSetting>
  )
}

export default observer(AppZhinan)
