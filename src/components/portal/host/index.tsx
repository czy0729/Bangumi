/*
 * @Author: czy0729
 * @Date: 2026-08-12 08:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-11 06:44:51
 */
import { View } from 'react-native'
import { PortalContext } from '../context'
import PortalLayer from '../layer'
import { usePortalHost } from './hooks'
import { styles } from './styles'

import type { ReactNode } from 'react'

/**
 * Portal host 实际渲染所有通过 add/Portal 挂载的门户
 */
function PortalHost({ children }: { children?: ReactNode }) {
  const { manager } = usePortalHost()

  return (
    <PortalContext.Provider value={manager}>
      <View style={styles.container} collapsable={false}>
        {children}
      </View>
      <PortalLayer manager={manager} />
    </PortalContext.Provider>
  )
}

PortalHost.displayName = 'Portal.Host'

export default PortalHost
