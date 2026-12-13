/*
 * @Author: czy0729
 * @Date: 2026-10-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 06:11:18
 *
 * 目录编纂者切换条
 */
import { observer } from 'mobx-react'
import { SegmentedControl } from '@components'
import { useStore } from '@stores'
import { DATA_USERS } from '../../ds'
import { VALUES } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Tab() {
  const { $ } = useStore<Ctx>()

  const { _loaded } = $.state

  // 加载门控由自身订阅, 调用方 headerRight 才能保持稳定引用
  if (!_loaded) return null

  const styles = memoStyles()

  const { userId } = $

  return (
    <SegmentedControl
      style={styles.segment}
      size={11}
      values={VALUES}
      selectedIndex={DATA_USERS.findIndex(item => item.userId === userId)}
      onValueChange={value => {
        const index = VALUES.indexOf(value)
        if (index !== -1) $.onUserSelect(DATA_USERS[index].userId)
      }}
    />
  )
}

export default observer(Tab)
