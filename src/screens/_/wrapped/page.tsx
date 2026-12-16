/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * wrapped 页面 (按年度配置接入)
 */
import { StatusBar } from 'react-native'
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
  const {
    loading,
    year,
    html,
    source,
    webViewRef,
    statusBarStyle,
    pageBackgroundColor,
    handleOpen,
    handleLoad,
    handleError,
    handleMessage,
    handleSubmit,
    handleShouldStartLoad
  } = useWrappedPage({ navigation, route, edition })

  return (
    <Component id='screen-award'>
      <Page
        statusBarEvent={false}
        style={stl(styles.container, { backgroundColor: pageBackgroundColor })}
      >
        <StatusBar barStyle={statusBarStyle} />
        {loading && <Loading onOpen={handleOpen} />}

        {!!html && (
          <WebView
            source={source}
            webViewRef={webViewRef}
            statusBarColor={pageBackgroundColor}
            onLoad={handleLoad}
            onError={handleError}
            onMessage={handleMessage}
            onSubmit={(url, method, data) => handleSubmit({ url, method, data })}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
          />
        )}

        <Extra year={year} />
      </Page>
    </Component>
  )
}

export default observer(WrappedPage)
