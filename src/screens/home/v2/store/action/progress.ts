/*
 * @Author: czy0729
 * @Date: 2026-08-27 02:45:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-28 10:00:00
 *
 * 首页进度操作: 单集 / 批量 watched 状态同步与提交
 */
import { collectionStore, userStore } from '@stores'
import { feedback, info } from '@utils'
import { logger } from '@utils/dev'
import { t } from '@utils/fetch'
import { resolveWatchedSort } from '@utils/subject/progress'
import { webhookEp } from '@utils/webhooks'
import { MODEL_EP_STATUS } from '@constants'
import { NAMESPACE } from '../ds'
import Collection from './collection'

import type { Ep } from '@stores/subject/types'
import type { EpId, EpStatus, SubjectId } from '@types'

export default class Progress extends Collection {
  /** 章节更新统一入口 */
  doUpdateEp = async (value: string | number, item: Ep, subjectId: SubjectId) => {
    try {
      await collectionStore.doUpdateSubjectEp(
        {
          subjectId,
          watchedEps: value
        },
        () => {
          this.prepareEpsFlip(subjectId)
          userStore.fetchCollectionSingle(subjectId)
          this.fetchUserProgress(subjectId)

          webhookEp(
            {
              ...item,
              status: 'watched',
              batch: true
            },
            this.subject(subjectId),
            userStore.userInfo
          )
        }
      )
    } catch (error) {
      logger.error(NAMESPACE, 'doUpdateEp', error)
    }
  }

  /** 更新收视进度 */
  doUpdateEpStatus = async (value: string | number, item: Ep, subjectId: SubjectId) => {
    const status = MODEL_EP_STATUS.getValue<EpStatus>(value)

    if (!item?.id || !status) return
    const success: boolean = await userStore
      .doUpdateEpStatus({ id: item.id, status })
      .catch(() => false)
    if (success !== true) {
      info('进度更新未确认，请刷新后重试')
      return
    }

    this.prepareEpsFlip(subjectId)
    userStore.fetchCollectionSingle(subjectId)
    this.fetchUserProgress(subjectId)

    webhookEp(
      {
        ...item,
        status,
        batch: false
      },
      this.subject(subjectId),
      userStore.userInfo
    )

    t('首页.章节菜单操作', {
      title: '更新收视进度',
      subjectId,
      status
    })
  }

  /** 批量更新收视进度 */
  doUpdateSubjectWatched = async (item: Ep, subjectId: SubjectId) => {
    const subject = this.subject(subjectId)
    const sort = resolveWatchedSort(subject?.eps, item?.id)
    if (!sort) {
      info('无法确认正篇位置，请刷新章节')
      return
    }

    // [待迁移] 老 API 不支持任何 NSFW 的修改
    if (subject?.v0) return this.doUpdateEp(sort, item, subjectId)

    const success: boolean = await userStore
      .doUpdateSubjectWatched({ subjectId, sort })
      .catch(() => false)
    if (success !== true) {
      info('进度更新未确认，请刷新后重试')
      return
    }

    this.prepareEpsFlip(subjectId)
    userStore.fetchCollectionSingle(subjectId)
    this.fetchUserProgress(subjectId)

    webhookEp(
      {
        ...item,
        status: 'watched',
        batch: true
      },
      this.subject(subjectId),
      userStore.userInfo
    )

    t('首页.章节菜单操作', {
      title: '批量更新收视进度',
      subjectId
    })
  }

  /** @deprecated 章节按钮长按 */
  doEpsLongPress = async (
    {
      id
    }: {
      id: EpId
    },
    subjectId: SubjectId
  ) => {
    const userProgress = this.userProgress(subjectId)
    if (!id || !userProgress?._loaded) {
      info('无法确认进度，请刷新后重试')
      return
    }
    let status: EpStatus
    if (userProgress[id]) {
      // 已观看 -> 撤销
      status = MODEL_EP_STATUS.getValue<EpStatus>('撤销')
    } else {
      // 未观看 -> 看过
      status = MODEL_EP_STATUS.getValue<EpStatus>('看过')
    }

    if (!status) return
    const success: boolean = await userStore.doUpdateEpStatus({ id, status }).catch(() => false)
    if (success !== true) {
      info('进度更新未确认，请刷新后重试')
      return
    }
    feedback()

    userStore.fetchCollectionSingle(subjectId)
    this.fetchUserProgress(subjectId)

    t('首页.章节按钮长按', {
      subjectId
    })
  }
}
