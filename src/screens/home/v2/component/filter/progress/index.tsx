/*
 * @Author: czy0729
 * @Date: 2026-12-14 04:45:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 06:20:00
 *
 * 搜索框刷新进度环: 独立订阅收敛后的进度档位; 结束时写 100, 环走完全程后自行隐藏
 */
import { observer } from 'mobx-react'
import { CircularProgress } from '@components'
import { _, useStore } from '@stores'
import { styles } from './styles'

import type { Ctx } from '../../../types'

/** 刷新进度环 */
function FilterProgress() {
  const { $ } = useStore<Ctx>()

  // 刷新结束时 progressPercent 被清空, 写 100 让环走完全程后自行隐藏
  return (
    <CircularProgress
      style={styles.loading}
      size={16}
      strokeWidth={1.5}
      showText={false}
      color={_.colorIcon}
      autoHide
      percent={$.progressFetching ? $.progressPercent || 0 : 100}
    />
  )
}

export default observer(FilterProgress)
