/*
 * @Author: czy0729
 * @Date: 2026-08-25 02:51:00
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-08-25 02:51:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { useBlockAnchor } from './hooks'

import type { Props } from './types'

/** 区块锚点 */
function BlockAnchor({ title, onBlockRef, style }: Props) {
  const anchor = useBlockAnchor(title, onBlockRef)
  return <View {...anchor} style={stl(_.container.layout, style)} collapsable={false} />
}

export default observer(BlockAnchor)
