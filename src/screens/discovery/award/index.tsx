/*
 * @Author: czy0729
 * @Date: 2019-05-29 19:37:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 06:57:35
 */
import { observer } from 'mobx-react'
import { Component, Page } from '@components'
import { AWARD_2025_EDITION, isAward2025Uri } from '@_/wrapped/2025'
import WrappedPage from '@_/wrapped/page'
import { isWrappedUri, WRAPPED_EDITION } from '@_/wrapped/wrapped-2026'
import { stl } from '@utils'
import Extra from './component/extra'
import Loading from './component/loading'
import WebView from './component/web-view'
import { useAwardPage } from './hooks'
import { styles } from './styles'

import type { NavigationProps } from '@types'
import type { Params } from './types'

/** 传统年鉴页面 */
const LegacyAward = observer((props: NavigationProps<Params>) => {
  const { loading, year, html, source, handleOpen, handleLoad, handleError, handleMessage } =
    useAwardPage(props)

  return (
    <Component id='screen-award'>
      <Page style={stl(styles.container, year === '2025' && styles.container2025)}>
        {loading && <Loading onOpen={handleOpen} />}

        {!!html && (
          <WebView
            year={year}
            source={source}
            onLoad={handleLoad}
            onError={handleError}
            onMessage={handleMessage}
          />
        )}

        <Extra year={year} />
      </Page>
    </Component>
  )
})

/** 年鉴 */
function Award(props: NavigationProps<Params>) {
  const uri = props.route?.params?.uri || ''
  if (isAward2025Uri(uri)) {
    return <WrappedPage key={AWARD_2025_EDITION.year} {...props} edition={AWARD_2025_EDITION} />
  }
  if (isWrappedUri(uri)) {
    return <WrappedPage key={WRAPPED_EDITION.year} {...props} edition={WRAPPED_EDITION} />
  }

  return <LegacyAward {...props} />
}

export default observer(Award)
