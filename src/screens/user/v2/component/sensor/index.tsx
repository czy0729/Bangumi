/*
 * @Author: czy0729
 * @Date: 2026-03-14 16:48:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-22 06:06:30
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { IconSensor } from '@_'
import { systemStore } from '@stores'
import { feedback } from '@utils'

import type { WithViewStyles } from '@types'

function Sensor({ style }: WithViewStyles) {
  return (
    <View style={style}>
      <IconSensor
        enabled={systemStore.setting.userSensor}
        onPress={() => {
          systemStore.switchSetting('userSensor')
          feedback(true)
        }}
      />
    </View>
  )
}

export default observer(Sensor)
