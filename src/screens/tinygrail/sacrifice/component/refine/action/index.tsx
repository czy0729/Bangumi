/*
 * @Author: czy0729
 * @Date: 2024-03-11 18:21:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 *
 * 圣殿精炼入口
 */
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Action() {
  const { $ } = useStore<Ctx>()
  if (!$.myTemple.assets) return null

  const styles = memoStyles()

  return (
    <Touchable style={styles.button} onPress={$.openRefine}>
      <Text style={styles.label} size={15} bold>
        圣殿精炼
      </Text>
      <Iconfont name='md-navigate-next' color={styles.label.color} size={18} />
    </Touchable>
  )
}

export default observer(Action)
