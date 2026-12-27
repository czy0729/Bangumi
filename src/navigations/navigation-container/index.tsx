/*
 * @Author: czy0729
 * @Date: 2022-03-07 18:02:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-09 11:52:15
 */
import { useState } from 'react'
import { observer } from 'mobx-react'
import { NavigationContainer as NavigationNativeContainer } from '@react-navigation/native'
import { navigationReference } from '@utils'
import { syncNavigationState } from '@utils/status-bar/controller'
import { GrailFireworks } from '@tinygrail/ui'
import { getTheme, useNavigationRef } from './utils'

import type { Props } from './types'

function NavigationContainer({ children }: Props) {
  const navigationRef = useNavigationRef()
  const [inTinygrail, setInTinygrail] = useState(false)

  function syncTinygrail() {
    const route = navigationRef.current?.getCurrentRoute?.()
    setInTinygrail(!!route?.name.startsWith('Tinygrail'))
  }

  return (
    <NavigationNativeContainer
      // @ts-expect-error
      ref={navigationRef}
      theme={getTheme()}
      onReady={() => {
        if (navigationRef.current) {
          navigationReference(navigationRef.current)
          syncNavigationState(navigationRef.current.getRootState())
          syncTinygrail()
        }
      }}
      onStateChange={state => {
        syncNavigationState(state)
        syncTinygrail()
      }}
    >
      {children}
      {inTinygrail && <GrailFireworks />}
    </NavigationNativeContainer>
  )
}

export default observer(NavigationContainer)
