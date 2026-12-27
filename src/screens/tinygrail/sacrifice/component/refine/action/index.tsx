/*
 * @Author: czy0729
 * @Date: 2024-03-11 18:21:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 圣殿精炼入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont } from '@components'
import { useStore } from '@stores'
import { GrailSubmit, REFINE_GRADIENT } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Action() {
  const { $ } = useStore<Ctx>()
  if (!$.myTemple.assets) return null

  const styles = memoStyles()

  return (
    <View style={styles.button}>
      <GrailSubmit tone='violet' title='选择精炼方式' showIcon={false} onPress={$.openRefine} />
      <View style={styles.arrow} pointerEvents='none'>
        <Iconfont name='md-navigate-next' color={REFINE_GRADIENT.ink} size={18} />
      </View>
    </View>
  )
}

export default observer(Action)
