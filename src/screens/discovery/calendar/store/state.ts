/*
 * @Author: czy0729
 * @Date: 2024-06-20 17:24:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 *
 * 每日放送可观察状态与持久化
 */
import { action, observable, runInAction } from 'mobx'
import Store from '@utils/store'
import { buildStorageKey } from '@utils/store/utils'
import { getStorage } from '@utils/storage'
import { EXCLUDE_STATE, NAMESPACE, STATE } from './ds'

import type { CalendarOptions } from '../types'

/** 已提交的深夜设置，首次保存前由发现页读取本地配置 */
export const savedLateNight = observable.box<boolean | undefined>(undefined)

let loading: Promise<void> | null = null

/** 读取本地深夜设置并缓存，日历页初始化或保存时同步回填 */
export function loadSavedLateNight() {
  if (savedLateNight.get() !== undefined || loading) return

  const commit = (value: boolean) => {
    runInAction(() => {
      if (savedLateNight.get() === undefined) savedLateNight.set(value)
    })
  }

  loading = getStorage<Partial<CalendarOptions>>(buildStorageKey(NAMESPACE))
    .then(options => commit(options?.lateNight === true))
    .catch(() => commit(false))
    .finally(() => {
      loading = null
    })
}

export default class State extends Store<typeof STATE> {
  state = observable(STATE)

  save = action(() => {
    savedLateNight.set(this.state.lateNight)
    return this.saveStorage(NAMESPACE, EXCLUDE_STATE)
  })
}
