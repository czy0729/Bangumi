/*
 * @Author: czy0729
 * @Date: 2024-03-07 16:33:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 18:00:00
 *
 * 精炼模块标题
 */
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { styles } from './styles'

import type { Ctx } from '../../../types'

function Head() {
  const { $ } = useStore<Ctx>()
  const { showRefine } = $.state
  return (
    <Touchable style={showRefine && styles.expanded} onPress={$.toggleRefine}>
      <Text style={styles.touch} type='tinygrailPlain' size={13} align='center'>
        精炼
      </Text>
      {showRefine && (
        <Iconfont name='md-keyboard-arrow-up' color={_.colorTinygrailText} size={18} />
      )}
    </Touchable>
  )
}

export default observer(Head)
