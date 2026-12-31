/*
 * @Author: czy0729
 * @Date: 2023-08-10 04:16:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-06-22 21:36:38
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'

import type { Props } from './types'

/** 首屏只保留页面布局，采样由导航根统一管理。 */
export const BlurViewRoot = observer(({ children }: Props) => (
  <View style={_.container.plain}>{children}</View>
))

export default BlurViewRoot
