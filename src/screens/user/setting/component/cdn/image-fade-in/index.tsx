/*
 * @Author: czy0729
 * @Date: 2024-04-20 22:45:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { IconAnimation } from '../../icons'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'

/** 图片渐出动画 */
function ImageFadeIn() {
  const { value, handleSwitch } = useAsyncSwitchSetting('imageFadeIn')

  return (
    <ItemSetting
      switchRow
      icon={<IconAnimation />}
      ft={
        <Switch
          accessibilityLabel={TEXTS.imageFadeIn.hd}
          testID='imageFadeIn'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: '图片渐出动画',
              checked: !value
            })
          }}
        />
      }
      {...TEXTS.imageFadeIn}
    >
      <Heatmap id='设置.切换' title='图片渐出动画' />
    </ItemSetting>
  )
}

export default observer(ImageFadeIn)
