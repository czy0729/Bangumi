/*
 * @Author: czy0729
 * @Date: 2024-01-20 08:32:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:39:10
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { systemStore, useStore } from '@stores'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Container({ subjectId, children }: Props) {
  const { $ } = useStore<Ctx>()

  const styles = memoStyles()

  return (
    <View
      style={
        systemStore.setting.heatMap && $.isItemExpanded(subjectId) ? styles.heatMap : styles.item
      }
    >
      {children}
    </View>
  )
}

export default observer(Container)
