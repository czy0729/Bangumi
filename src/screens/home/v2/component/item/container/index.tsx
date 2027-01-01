/*
 * @Author: czy0729
 * @Date: 2024-01-20 08:32:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:39:10
 */
import { createContext, useEffect, useState } from 'react'
import { View } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { systemStore, useStore } from '@stores'
import { memoStyles } from './styles'

import type { SharedValue } from 'react-native-reanimated'
import type { Ctx } from '../../../types'
import type { Props } from './types'

export const ExpandProgress = createContext<SharedValue<number> | null>(null)

function Container({ subjectId, children }: Props) {
  const { $ } = useStore<Ctx>()
  const expanded = $.isItemExpanded(subjectId)
  const progress = useSharedValue(expanded ? 1 : 0)
  const [opened, setOpened] = useState(expanded)
  useEffect(() => {
    if (expanded && !opened) setOpened(true)
  }, [expanded, opened])
  const styles = memoStyles()

  return (
    <ExpandProgress.Provider value={expanded || opened ? progress : null}>
      <View style={systemStore.setting.heatMap && expanded ? styles.heatMap : styles.item}>
        {children}
      </View>
    </ExpandProgress.Provider>
  )
}

export default observer(Container)
