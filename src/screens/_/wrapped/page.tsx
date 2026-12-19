/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * wrapped 页面 (按年度配置接入)
 */
import { useEffect } from 'react'
import { observer } from 'mobx-react'
import { Component, Page } from '@components'
import { stl } from '@utils'
import Extra from './component/extra'
import Loading from './component/loading'
import WebView from './component/web-view'
import { useWrappedPage } from './hooks'
import { styles } from './styles'

import type { NavigationProps } from '@types'
import type { Params, WrappedEdition } from './types'

type Props = NavigationProps<Params> & {
  /** 年度配置 */
  edition: WrappedEdition
}

function WrappedPage({ navigation, route, edition }: Props) {
  // 按年度配置覆盖全局 freezeOnBlur, 未配置时恢复默认 true
  useEffect(() => {
    navigation.setOptions({ freezeOnBlur: edition.freezeOnBlur ?? true })
  }, [edition.freezeOnBlur, navigation])

  const {
    loading,
    year,
    html,
    source,
    webViewRef,
    statusBarIntent,
    pageBackgroundColor,
    handleOpen,
    handleLoad,
    handleError,
    handleMessage,
    handleShouldStartLoad
  } = useWrappedPage({ navigation, route, edition })

  return (
    <Component id='screen-award'>
      <Page
        statusBar={statusBarIntent}
        style={stl(styles.container, { backgroundColor: pageBackgroundColor })}
      >
        {loading && <Loading onOpen={handleOpen} />}
        {!!html && (
          <WebView
            source={source}
            webViewRef={webViewRef}
            statusBarColor={pageBackgroundColor}
            safeAreaBackground={edition.safeAreaBackground}
            onLoad={handleLoad}
            onError={handleError}
            onMessage={handleMessage}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
          />
        )}
        <Extra year={year} />
      </Page>
    </Component>
  )
}

export default observer(WrappedPage)
