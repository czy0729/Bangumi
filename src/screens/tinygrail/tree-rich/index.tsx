/*
 * @Author: czy0729
 * @Date: 2019-11-27 21:50:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 前百首富
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Activity, Component, HeaderV2 } from '@components'
import { _, StoreContext } from '@stores'
import { stl } from '@utils'
import { useInsets } from '@utils/hooks'
import TinygrailPage from '@tinygrail/_/page'
import { GrailHeaderIcon } from '@tinygrail/ui'
import Chart from './chart'
import { useTinygrailTreeRichPage } from './hooks'
import ToolBar from './tool-bar'
import { HM } from './ds'
import { memoStyles } from './styles'

import type { NavigationProps } from '@types'

function TinygrailTreeRich(props: NavigationProps) {
  const { id, $, handleMyAssets } = useTinygrailTreeRichPage(props)
  const styles = memoStyles()
  const { bottom } = useInsets()
  const { loading } = $.state
  const headerRight = useCallback(
    () => (
      <>
        <GrailHeaderIcon
          name='md-insert-chart-outlined'
          accessibilityLabel='我的资产分析'
          onPress={handleMyAssets}
        />
        {loading ? (
          <View style={styles.refresh}>
            <Activity color={_.colorTinygrailIcon} />
          </View>
        ) : (
          <GrailHeaderIcon name='md-refresh' last onPress={$.refresh} />
        )}
      </>
    ),
    [$, handleMyAssets, loading, styles]
  )

  return (
    <Component id='screen-tinygrail-tree-rich'>
      <StoreContext.Provider value={id}>
        <TinygrailPage style={styles.background}>
          <View style={stl(styles.column, { paddingBottom: bottom })}>
            <ToolBar />
            <Chart />
          </View>
        </TinygrailPage>
        <HeaderV2
          backgroundStyle={styles.background}
          title='前百首富'
          hm={HM}
          headerRight={headerRight}
        />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailTreeRich)
