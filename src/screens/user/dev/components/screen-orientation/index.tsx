/*
 * @Author: czy0729
 * @Date: 2022-03-01 11:35:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-02 05:52:07
 *
 * 屏幕旋转解锁
 */
import { observer } from 'mobx-react'
import * as orientation from 'expo-screen-orientation'
import { Touchable } from '@components'
import { ItemSetting, SettingText } from '@_'

function ScreenOrientation() {
  return (
    <ItemSetting
      hd='Screen Orientation Lock'
      ft={
        <Touchable
          onPress={() => {
            orientation.unlockAsync()
          }}
        >
          <SettingText role='action'>解锁旋转</SettingText>
        </Touchable>
      }
      withoutFeedback
    />
  )
}

export default observer(ScreenOrientation)
