/*
 * @Author: czy0729
 * @Date: 2026-12-14 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:00:00
 *
 * 右侧封面
 */
import { observer } from 'mobx-react'
import { Cover, Touchable } from '@components'
import { _ } from '@stores'

import type { Props } from './types'

function CoverItem({ style, src, size, height, type, cdn, onPress }: Props) {
  return (
    <Touchable style={style} animate onPress={onPress}>
      <Cover src={src} size={size} height={height} radius={_.radiusSm} type={type} cdn={cdn} />
    </Touchable>
  )
}

export default observer(CoverItem)
