/*
 * @Author: czy0729
 * @Date: 2024-09-06 00:36:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-28 09:00:00
 *
 * 派生: 人物作品列表 (云快照兜底 / 收藏过滤) 与网页地址
 */
import { computed } from 'mobx'
import { subjectStore } from '@stores'
import { computedFn } from '@utils/computed-fn'
import { HTML_MONO_WORKS, LIST_EMPTY } from '@constants'
import { OTA_PAGE_TOTAL } from '../../ds'
import State from './state'

import type { MonoWorks } from '@stores/subject/types'
import type { SubjectId } from '@types'
import type { SnapshotId } from '../types'

export default class Computed extends State {
  /** 人物 Id */
  @computed get monoId() {
    return this.params.monoId
  }

  /** 人物作品 */
  @computed get monoWorks() {
    return subjectStore.monoWorks(this.monoId)
  }

  /** 过滤数据 */
  @computed get list(): MonoWorks {
    if (!this.monoWorks._loaded) {
      if (!this.ota) return LIST_EMPTY as MonoWorks

      return {
        ...this.ota,
        pagination: {
          page: 1,
          pageTotal: OTA_PAGE_TOTAL
        }
      }
    }

    if (this.state.collected) return this.monoWorks

    return {
      ...this.monoWorks,
      list: this.monoWorks.list.filter(item => !item.collected)
    }
  }

  /** 网页地址 */
  @computed get url() {
    return HTML_MONO_WORKS(this.monoId, this.state.position, this.state.order)
  }

  /** 条目信息 */
  subject = computedFn((subjectId: SubjectId) => {
    return subjectStore.subject(subjectId)
  })

  /** 云快照 */
  @computed get ota() {
    return this.state.ota[this.thirdPartyKey]
  }

  @computed get thirdPartyKey() {
    const query = [this.monoId, this.state.order, this.state.position].join('_')
    return `works_${query}`.replace('/', '_') as SnapshotId
  }

  @computed get hm() {
    return [this.url, 'Works']
  }

  @computed get loading() {
    return !this.list._loaded
  }
}
