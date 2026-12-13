/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 05:58:00
 *
 * 单颗评分按钮 (图标颜色跟随主题, 故走 observer)
 */
import { observer } from 'mobx-react'
import { Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { styles } from './styles'

import type { Props } from './types'

function Star({ item, type, onPress, style }: Props) {
  return (
    <Touchable
      style={stl(styles.star, item > 1 && _.ml.sm, style)}
      animate
      scale={0.9}
      onPress={onPress}
    >
      <Iconfont
        name={type}
        size={36}
        color={type === 'md-star-outline' ? _.colorIcon : _.colorWarning}
      />
    </Touchable>
  )
}

export default observer(Star)
