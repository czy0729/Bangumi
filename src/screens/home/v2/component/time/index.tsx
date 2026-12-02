/*
 * @Author: czy0729
 * @Date: 2024-03-26 18:00:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-02 12:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { systemStore } from '@stores'
import { r } from '@utils/dev'
import { COMPONENT } from './ds'

import type { Props } from './types'

function Time({ value }: Props) {
  r(COMPONENT)

  // 装饰文字, 不参与触摸
  return (
    <View
      style={{
        bottom: systemStore.setting.homeListCompact ? 4 : 8
      }}
      pointerEvents='none'
    >
      <Text type='sub' size={12}>
        {value} 在玩
      </Text>
    </View>
  )
}

export default observer(Time)
