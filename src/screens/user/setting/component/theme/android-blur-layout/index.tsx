/*
 * @Author: czy0729
 * @Date: 2024-04-20 15:54:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { systemStore } from '@stores'
import { t } from '@utils/fetch'
import { IconBell, IconChat, IconPanelBottom, IconPanelTop, IconSquare } from '../../icons'
import { BLUR_SETTINGS, TEXTS } from '../ds'

import type { Props } from './types'

/** 各毛玻璃位置对应的图标 */
const ICONS = {
  blurTopTabs: <IconPanelTop />,
  blurBottomTabs: <IconPanelBottom />,
  blurInput: <IconChat />,
  blurToast: <IconBell />,
  blurModal: <IconSquare />
}

/** 毛玻璃可选布局 */
function AndroidBlurLayout({ shows, filter }: Props) {
  return (
    <>
      {BLUR_SETTINGS.map(item => {
        const title = TEXTS[item].hd
        const value = systemStore.setting[item]

        return (
          <ItemSetting
            switchRow
            icon={ICONS[item]}
            key={item}
            show={shows[item]}
            ft={
              <Switch
                accessibilityLabel={title}
                testID={item}
                checked={value}
                onChange={() => {
                  systemStore.switchSetting(item)

                  t('设置.切换', {
                    title,
                    checked: !value
                  })
                }}
              />
            }
            filter={filter}
            sub
            {...TEXTS[item]}
          >
            <Heatmap id='设置.切换' title={title} />
          </ItemSetting>
        )
      })}
    </>
  )
}

export default observer(AndroidBlurLayout)
