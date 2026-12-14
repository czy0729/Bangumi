/*
 * 小圣杯图标
 * @Author: czy0729
 * @Date: 2019-09-07 15:58:40
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-20 04:38:09
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { _, systemStore } from '@stores'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { EVENT } from '@constants'
import { IconTabsHeader } from '../tabs-header'

import type { Props as IconTinygrailProps } from './types'
export type { IconTinygrailProps }

export const IconTinygrail = observer(
  ({ style, navigation, color, event = EVENT }: IconTinygrailProps) => {
    const handleTinygrail = useStableFn(() => {
      const { id, data } = event
      t(id, {
        to: 'Tinygrail',
        ...data
      })
      navigation.push('Tinygrail')
    })
    const handleCalendar = useStableFn(() => {
      const { id, data } = event
      t(id, {
        to: 'Calendar',
        ...data
      })
      navigation.push('Calendar')
    })

    if (systemStore.setting.tinygrail) {
      return (
        <IconTabsHeader
          style={style}
          name='trophy'
          size={19}
          color={_.colorDesc}
          onPress={handleTinygrail}
        >
          <Heatmap right={52} id='首页.跳转' to='Tinygrail' alias='小圣杯' transparent />
        </IconTabsHeader>
      )
    }

    return (
      <IconTabsHeader
        style={style}
        name='md-calendar-today'
        size={18}
        color={color}
        onPress={handleCalendar}
      />
    )
  }
)

export default IconTinygrail
