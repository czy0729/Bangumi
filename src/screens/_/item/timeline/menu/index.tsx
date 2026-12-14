/*
 * @Author: czy0729
 * @Date: 2026-12-14 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:00:00
 *
 * 条目右侧操作: 删除 / 隐藏菜单
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Popover, Touchable } from '@components'
import { SHARE_MODE } from '@constants'
import { HIDDEN_DS } from '../ds'

import type { Props } from './types'

function Menu({ wrapperStyle, style, clearHref, onClear, onSelect }: Props) {
  return (
    <View style={wrapperStyle}>
      {!SHARE_MODE &&
        (clearHref ? (
          <Touchable style={style} onPress={onClear}>
            <Iconfont name='md-close' size={18} />
          </Touchable>
        ) : (
          <Popover style={style} data={HIDDEN_DS} onSelect={onSelect}>
            <Iconfont name='md-more-vert' size={18} />
          </Popover>
        ))}
    </View>
  )
}

export default observer(Menu)
