/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:40:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { getTimestamp } from '@utils'
import { TABS, TABS_VERSION } from '../ds'
import Action from './action'
import { NAMESPACE } from './ds'

/** 旧版标签页顺序: 精炼排行已移除, 其余页码前移一位 */
const LEGACY_TAB_KEYS = ['refine/temple', 'msrc', 'mvc', 'mrc', 'mfc'] as const

/** 迁移旧版缓存页码到当前标签页索引 */
function migratePage(page: unknown) {
  const legacyKey =
    typeof page === 'number' && Number.isInteger(page) ? LEGACY_TAB_KEYS[page] : undefined
  if (!legacyKey || legacyKey === 'refine/temple') return 0
  const index = TABS.findIndex(item => item.key === legacyKey)
  return index < 0 ? 0 : index
}

/** 兜底越界页码 */
function clampPage(page: unknown) {
  const value = typeof page === 'number' && Number.isFinite(page) ? Math.trunc(page) : 0
  return Math.min(Math.max(value, 0), TABS.length - 1)
}

export default class ScreenTinygrailOverview extends Action {
  init = async () => {
    const { _loaded } = this.state
    const current = getTimestamp()
    const needFetch = !_loaded || current - Number(_loaded) > 60
    const storage = (await this.getStorage(NAMESPACE)) || {}
    const needMigrate = storage.tabsVersion !== TABS_VERSION
    const page = needMigrate ? migratePage(storage.page) : clampPage(storage.page)
    this.setState({
      ...storage,
      page,
      tabsVersion: TABS_VERSION,
      _loaded: needFetch ? current : _loaded
    })
    if (needMigrate || page !== storage.page) this.save()

    if (needFetch) this.fetchList(this.currentKey)

    return true
  }
}
