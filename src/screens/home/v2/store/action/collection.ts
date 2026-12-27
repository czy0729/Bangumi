/*
 * @Author: czy0729
 * @Date: 2026-08-27 02:45:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:39:22
 *
 * 首页收藏操作: 条目收藏状态修改
 */
import { collectionStore, userStore } from '@stores'
import { feedback, info } from '@utils'
import { t } from '@utils/fetch'
import { webhookCollection, webhookEp } from '@utils/webhooks'
import { MODEL_COLLECTION_STATUS, MODEL_EP_STATUS } from '@constants'
import Ui from './ui'

import type { EpId, EpStatus, RatingStatus, SubjectId } from '@types'

export default class Collection extends Ui {
  /** 管理收藏 */
  doUpdateCollection = async (values: Parameters<typeof collectionStore.doUpdateCollection>[0]) => {
    // noConsole: 关闭 fetch 层的全局 loading, 提交进度由弹窗提交按钮自身的转圈承担
    const result = await collectionStore.doUpdateCollection({
      ...values,
      noConsole: true
    })

    // 失败 / 结果未确认: 弹窗层统一提示, 不关弹窗可直接重试
    if (result !== 'success') return result

    // 不是在看的话要删掉对应条目信息
    if (values.status !== MODEL_COLLECTION_STATUS.getValue<RatingStatus>('在看')) {
      userStore.removeCollection(values.subjectId)
    }

    webhookCollection(values, this.subject(values.subjectId), userStore.userInfo)

    t('首页.管理收藏', {
      subjectId: values.subjectId
    })
    return 'success' as const
  }

  /** 仅锁定本次会话内进行中的请求 */
  private readonly watchingNext = new Set<string>()

  /** 观看按钮显示的下一章节 */
  doWatchedNextEp = async (subjectId: SubjectId, id: EpId) => {
    const key = String(subjectId)
    if (this.watchingNext.has(key) || !/^[1-9]\d*$/.test(String(id))) return

    this.watchingNext.add(key)
    try {
      const data = await this.fetchUserProgress(subjectId)
      const progress = Array.isArray(data) ? data[0] : data
      if (String(progress?.subject_id) !== key || !Array.isArray(progress?.eps)) {
        info('无法确认进度，请刷新后重试')
        return
      }
      if (String(this.nextWatchEp(subjectId).id) !== String(id)) {
        info('下一章节已变化，请重新选择')
        return
      }

      const success: boolean = await userStore.doUpdateEpStatus({
        id,
        status: MODEL_EP_STATUS.getValue<EpStatus>('看过')
      })
      if (success !== true) {
        info('进度更新未确认，请刷新后重试')
        return
      }

      this.prepareEpsFlip(subjectId)
      userStore.fetchCollectionSingle(subjectId)
      webhookEp(
        { status: 'watched', id, batch: false },
        this.subject(subjectId),
        userStore.userInfo
      )
      t('首页.观看下一章节', { subjectId })

      await this.fetchUserProgress(subjectId)
      // 展开时由章节翻转按钮触发震动
      if (!this.itemState(subjectId).expand) feedback()
    } catch {
      info('无法确认进度，请刷新后重试')
    } finally {
      this.watchingNext.delete(key)
    }
  }

  /** 更新书籍下一个章节 */
  doUpdateNext = (
    subjectId: SubjectId,
    epStatus?: string | number,
    volStatus?: string | number
  ) => {
    const current = this.collectionMap[subjectId]
    const changeChap = epStatus !== current?.ep_status
    const changeVol = volStatus !== current?.vol_status
    const previous = changeChap ? current?.ep_status : current?.vol_status
    const next = changeChap ? epStatus : volStatus
    if (
      changeChap === changeVol ||
      !Number.isSafeInteger(previous) ||
      previous < 0 ||
      next !== previous + 1
    ) {
      info('无法确认进度，请刷新后重试')
      return
    }

    const watchedEps = changeChap ? next : undefined
    const watchedVols = changeVol ? next : undefined
    collectionStore.doUpdateSubjectEp({ subjectId, watchedEps, watchedVols }, () => {
      feedback()
      userStore.fetchCollectionSingle(subjectId)
      webhookEp(
        { status: 'watched', sort: watchedEps, vols: watchedVols, batch: false },
        this.subject(subjectId),
        userStore.userInfo
      )
      t('首页.更新书籍下一个章节', { subjectId })
    })
  }
}
