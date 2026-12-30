/*
 * @Author: czy0729
 * @Date: 2019-11-20 17:58:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产分析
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
import { useTinygrailTreePage } from './hooks'
import ToolBar from './tool-bar'
import { HM } from './ds'
import { memoStyles } from './styles'

import type { NavigationProps } from '@types'

function TinygrailTree(props: NavigationProps) {
  const { id, $, handleAlert } = useTinygrailTreePage(props)
  const styles = memoStyles()
  const { bottom } = useInsets()
  const loading = $.state.loading || $.state.quoting
  const headerRight = useCallback(
    () => (
      <>
        {loading ? (
          <View style={styles.refresh}>
            <Activity color={_.colorTinygrailIcon} />
          </View>
        ) : (
          <GrailHeaderIcon name='md-refresh' onPress={$.refresh} />
        )}
        <GrailHeaderIcon name='md-info-outline' last onPress={handleAlert} />
      </>
    ),
    [$, handleAlert, loading, styles]
  )

  return (
    <Component id='screen-tinygrail-tree'>
      <StoreContext.Provider value={id}>
        <TinygrailPage style={styles.background}>
          <View style={stl(styles.column, { paddingBottom: bottom })}>
            <ToolBar />
            <Chart />
          </View>
        </TinygrailPage>
        <HeaderV2
          backgroundStyle={styles.background}
          title={$.params?.name || '资产分析'}
          alias='资产分析'
          hm={HM}
          headerRight={headerRight}
        />
      </StoreContext.Provider>
    </Component>
  )
}

export default observer(TinygrailTree)
