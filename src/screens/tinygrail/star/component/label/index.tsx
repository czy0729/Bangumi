/*
 * @Author: czy0729
 * @Date: 2021-03-12 14:02:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:45:00
 *
 * 全局/持仓模式切换 (复用献祭凹槽分段样式)
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { GrailSegment } from '@tinygrail/ui'
import { LABEL_DS } from './ds'
import { styles } from './styles'

import type { Ctx } from '../../types'

function Label() {
  const { $ } = useStore<Ctx>()
  const { _loaded, label } = $.state
  if (!_loaded) return null

  return (
    <GrailSegment
      size='mini'
      style={styles.segment}
      options={LABEL_DS}
      value={label}
      onChange={$.setLabel}
    />
  )
}

export default observer(Label)
