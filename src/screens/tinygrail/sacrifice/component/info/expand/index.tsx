/*
 * @Author: czy0729
 * @Date: 2024-03-07 06:39:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 21:00:00
 *
 * 封面显隐入口
 */
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Expand() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { showCover } = $.state
  return (
    <Touchable
      style={styles.link}
      onPress={$.toggleCover}
      accessibilityState={{ expanded: showCover }}
    >
      <Text style={styles.secondary} size={13}>
        {showCover ? '收起封面' : '显示封面'}
      </Text>
      <Iconfont
        name={showCover ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
        size={16}
        color={styles.secondary.color}
      />
    </Touchable>
  )
}

export default observer(Expand)
