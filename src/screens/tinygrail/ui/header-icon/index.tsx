/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 小圣杯页头右上角图标按钮: 统一触控高度、净距与视觉大小补偿
 */
import { observer } from 'mobx-react'
import { Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { HEADER_ICON } from '../theme'
import { styles } from './styles'

import type { Props } from './types'

function HeaderIcon({ name, onPress, size, last, style }: Props) {
  return (
    <Touchable style={stl(styles.button, last && styles.last, style)} onPress={onPress}>
      <Iconfont
        name={name}
        size={size ?? HEADER_ICON.sizes[name] ?? HEADER_ICON.size}
        color={_.colorTinygrailPlain}
      />
    </Touchable>
  )
}

export default observer(HeaderIcon)
