/*
 * @Author: czy0729
 * @Date: 2027-01-01
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 *
 * 窗口安全区内边距
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { SafeAreaProvider, useSafeAreaInsets } from '@utils/thirdParty/safe-area'
import { getInsetPadding } from './utils'

import type { Props } from './types'

function Content({ style, edges, ...other }: Omit<Props, 'modal'>) {
  const insets = useSafeAreaInsets()
  return <View {...other} style={stl(style, getInsetPadding(insets, edges, style))} />
}

export const SafeAreaView = observer(({ modal, ...props }: Props) => {
  if (!modal) return <Content {...props} />

  return (
    <SafeAreaProvider>
      <Content {...props} />
    </SafeAreaProvider>
  )
})

export default SafeAreaView
