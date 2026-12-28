/*
 * @Author: czy0729
 * @Date: 2023-04-07 07:37:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { useState } from 'react'
import { View } from 'react-native'
import { StorybookPage } from '@components/storybook'
import { ItemSetting } from '@_'
import { Switch } from '../switch'
import { SwitchPro as Component } from './index'

export default {
  title: 'components/SwitchPro',
  component: Component
}

export function SwitchPro() {
  const [value, setValue] = useState(true)
  return (
    <StorybookPage>
      <Component accessibilityLabel='旧接口' value={value} onSyncPress={setValue} />
    </StorybookPage>
  )
}

export function Settings() {
  const [checked, setChecked] = useState(false)
  return (
    <StorybookPage>
      <View style={{ width: 280 }}>
        <ItemSetting
          switchRow
          hd='仅显示收藏'
          ft={<Switch accessibilityLabel='仅显示收藏' checked={checked} onChange={setChecked} />}
        />
        <ItemSetting
          switchRow
          hd='禁用'
          ft={<Switch accessibilityLabel='禁用' checked disabled />}
        />
        <ItemSetting
          switchRow
          hd='头像加速'
          switchStatus='正在检查权限…'
          ft={<Switch accessibilityLabel='头像加速' busy />}
        />
        <ItemSetting
          switchRow
          hd='窄屏下的长标题与多行权限说明'
          information='权限检查完成前，开关保持原有设置。检查失败后可以再次尝试。'
          switchError='检查失败，请重试'
          ft={<Switch accessibilityLabel='权限检查' checked={false} onChange={() => {}} />}
        />
      </View>
    </StorybookPage>
  )
}
