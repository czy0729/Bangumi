// @rt-ignore-file
/*
 * @Author: czy0729
 * @Date: 2022-03-30 20:49:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12
 */
import { observer } from 'mobx-react'
import { syncSystemStore } from '@utils/async'
import { DEV as dev } from '@constants'
import DevFloat from './dev-float'
import { devLog, devLogLimit, devLogs } from './utils'

export { devLog, devLogs, devLogLimit }

/** dev 浮层入口 (hooks 隔离在内层, 避免运行时切换 dev 开关导致 hook 数量变化) */
export const DEV = observer(() => {
  if (!dev && !syncSystemStore().state.dev) return null

  return <DevFloat />
})

export default DEV
