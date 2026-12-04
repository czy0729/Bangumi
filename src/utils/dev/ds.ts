/*
 * @Author: czy0729
 * @Date: 2022-09-29 20:18:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 00:54:42
 */
import { WEB } from '@constants/device'
import { DEV } from '@src/config'
import { isTestEnv } from './env'

export const RERENDER_LOG_COUNT = 0

export const RERENDER_MEMO = {
  data: {} as Record<string, number>
}

if (DEV && !RERENDER_LOG_COUNT && !isTestEnv()) {
  setInterval(
    () => {
      RERENDER_MEMO.data = {}
    },
    WEB ? 15000 : 8000
  )
}
