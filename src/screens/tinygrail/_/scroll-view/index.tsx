/*
 * @Author: czy0729
 * @Date: 2024-03-01 23:27:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-05-13 16:46:53
 */
import { useCallback, useState } from 'react'
import { RefreshControl } from 'react-native'
import { observer } from 'mobx-react'
import { ScrollView as ScrollViewComp } from '@components'
import { _ } from '@stores'
import { feedback } from '@utils'

import type { Props } from './types'

const wait = (timeout: number) => {
  return new Promise(resolve => {
    setTimeout(resolve, timeout)
  })
}

function ScrollView({ onRefresh, onRefreshEnd, refreshColor, children, ...scrollProps }: Props) {
  const [refreshing, setRefreshing] = useState(false)

  const handleRefreshCallback = useCallback(async () => {
    if (!onRefresh) return

    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      wait(2000).then(() => {
        setRefreshing(false)
        feedback(true)
        onRefreshEnd?.()
      })
    }
  }, [onRefresh, onRefreshEnd])

  return (
    <ScrollViewComp
      {...scrollProps}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            colors={[refreshColor || _.colorTinygrailIcon]}
            progressBackgroundColor={_.select(_.colorPlain, _._colorDarkModeLevel2)}
            titleColor={refreshColor || _.colorTinygrailIcon}
            tintColor={refreshColor || _.colorTinygrailIcon}
            refreshing={refreshing}
            onRefresh={handleRefreshCallback}
          />
        ) : null
      }
      keyboardDismissMode='on-drag'
    >
      {children}
    </ScrollViewComp>
  )
}

export default observer(ScrollView)
