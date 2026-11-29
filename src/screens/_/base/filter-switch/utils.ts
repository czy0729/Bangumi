/*
 * @Author: czy0729
 * @Date: 2024-01-14 03:11:40
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 06:40:52
 */
import { getStorage } from '@utils'
import { FILTER_SWITCH_DS, FLITER_SWITCH_LAST_PATH_KEY, PATH_MAP } from './ds'

import type { Paths } from '@types'

/** 上次筛选切换的页面路径 */
export async function getLastPath(): Promise<Paths> {
  const path = (await getStorage(FLITER_SWITCH_LAST_PATH_KEY)) as Paths
  return path || PATH_MAP[FILTER_SWITCH_DS[0]]
}
