/*
 * @Author: czy0729
 * @Date: 2022-09-09 21:41:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-29 02:48:05
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ListView } from '@components'
import { BlurViewBottomTab, BlurViewRoot } from '@_'
import { _, systemStore, useStore } from '@stores'
import { useInsets } from '@utils/hooks'
import Dashboard from '../dashboard'
import StatusBarBlur from '../status-bar-blur'
import { useStatusBarBlurScroll } from '../status-bar-blur/hooks'
import { keyExtractor, renderItem } from './utils'
import { memoStyles } from './styles'

import type { GestureResponderEvent } from 'react-native'
import type { Ctx } from '../../types'

type Props = {
  /** 触摸移动回调 (live2D 视线跟随) */
  onTouchMove: (event: GestureResponderEvent) => void
}

function List({ onTouchMove }: Props) {
  const { $ } = useStore<Ctx>()

  const { headerHeight, statusBarHeight } = useInsets()

  const elHeader = useMemo(() => <Dashboard />, [])

  const styles = memoStyles()
  const { dragging } = $.state

  const { scrollY, handleScroll } = useStatusBarBlurScroll($.onScroll)

  return (
    <BlurViewRoot>
      <View
        style={styles.wrap}
        onTouchMove={systemStore.setting.live2DV2 ? onTouchMove : undefined}
      >
        <ListView
          ref={$.forwardRef}
          keyExtractor={keyExtractor}
          contentContainerStyle={_.container.bottom}
          progressViewOffset={_.ios(statusBarHeight, headerHeight)}
          data={$.state.home}
          ListHeaderComponent={elHeader}
          showFooter={!dragging && !systemStore.setting.live2DV2}
          scrollEnabled={!dragging}
          scrollEventThrottle={16}
          renderItem={renderItem}
          onScroll={handleScroll}
          onHeaderRefresh={dragging ? undefined : $.onHeaderRefresh}
        />
        <StatusBarBlur scrollY={scrollY} statusBarHeight={statusBarHeight} />
      </View>
      <BlurViewBottomTab />
    </BlurViewRoot>
  )
}

export default observer(List)
