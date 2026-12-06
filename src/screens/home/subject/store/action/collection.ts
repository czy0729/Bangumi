/*
 * @Author: czy0729
 * @Date: 2022-05-11 19:38:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-16 06:38:46
 */
import { collectionStore, userStore } from '@stores'
import { confirmDanger, feedback, info, sleep } from '@utils'
import { logger } from '@utils/dev'
import { t } from '@utils/fetch'
import { webhookCollection, webhookEp } from '@utils/webhooks'
import { MODEL_COLLECTION_STATUS, MODEL_EP_STATUS } from '@constants'
import { COMPONENT } from '../../ds'
import Social from './social'

import type {
  CollectionStatus,
  CollectionStatusCn,
  EpStatus,
  Id,
  RatingStatus,
  SubjectId
} from '@types'

/** 收藏管理 */
export default class Collection extends Social {
  /** 管理收藏 */
  doUpdateCollection = async (values: Parameters<typeof collectionStore.doUpdateCollection>[0]) => {
    let submitted = false
    try {
      this.prepareFlip()
      this.setState({
        disabled: true
      })

      submitted = true
      const result = await collectionStore.doUpdateCollection({
        ...values,
        noConsole: true
      })

      // 失败 / 结果未确认: 弹窗层统一提示, 不关弹窗可直接重试
      if (result !== 'success') return result

      try {
        // 提交已确认成功, 后续同步失败只记日志, 不改变结果
        const report = (error: unknown) => logger.error(COMPONENT, 'doUpdateCollection', error)

        collectionStore.fetchCollection(this.subjectId).catch(report)
        collectionStore.fetchCollectionStatusQueue([this.subjectId]).catch(report)

        if (values.status !== MODEL_COLLECTION_STATUS.getValue<RatingStatus>('在看')) {
          // 不是在看的话要在进度中删掉对应条目信息
          userStore.removeCollection(values.subjectId)
        } else {
          // 在看的话要在进度中添加对应条目信息
          userStore.addCollection(values.subjectId).catch(report)
        }

        this.fetchSubjectFromHTML(true).catch(report)
        webhookCollection(values, this.subject, userStore.userInfo)

        t('条目.管理收藏', {
          subjectId: this.subjectId
        })
      } catch (error) {
        logger.error(COMPONENT, 'doUpdateCollection', error)
      }

      return 'success'
    } catch (error) {
      logger.error(COMPONENT, 'doUpdateCollection', error)

      // 请求已发出时结果未知, 未发出则明确失败
      return submitted ? 'unknown' : 'failed'
    } finally {
      this.setState({
        disabled: false
      })
    }
  }

  /** 本集讨论 */

  doUpdateEp = async (
    { eps, vol }: { eps?: string | number; vol?: string | number },
    isNeedFeedback: boolean = false
  ) => {
    const submit = () => {
      try {
        this.prepareEpsFlip()

        collectionStore.doUpdateSubjectEp(
          {
            subjectId: this.subjectId,
            watchedEps: eps,
            watchedVols: vol
          },
          async () => {
            await this.refreshProgress()
            await this.fetchSubjectFromHTML(true, false)

            this.save()
            this.afterEpsFlip()
            if (isNeedFeedback) {
              info('已提交')
              feedback()
            }

            webhookEp(
              {
                status: 'watched',
                sort: eps,
                vols: vol,
                batch: false
              },
              this.subject,
              userStore.userInfo
            )
          }
        )
      } catch (error) {
        logger.error(COMPONENT, 'doUpdateEp', error)
      }
    }

    if (Number(eps) === 0 && (this.type === '动画' || this.type === '三次元')) {
      confirmDanger('进度更新为 0 的同时会清空所有章节状态，确定？', submit)
      return
    }

    submit()
  }

  /** 章节按钮长按, 切换单集看过/撤销状态 (绕过 doUpdateEp, 直接走 userStore.doUpdateEpStatus) */
  doEpsLongPress = async ({
    id
  }: Partial<{
    id: Id
  }>) => {
    try {
      const userProgress = this.userProgress
      let status: EpStatus
      if (userProgress[id]) {
        // 已观看 -> 撤销
        status = MODEL_EP_STATUS.getValue<EpStatus>('撤销')
      } else {
        // 未观看 -> 看过
        status = MODEL_EP_STATUS.getValue<EpStatus>('看过')
      }

      await userStore.doUpdateEpStatus({
        id,
        status
      })
      feedback()

      this.refreshProgress()

      t('条目.章节按钮长按', {
        subjectId: this.subjectId
      })
    } catch (error) {
      logger.error(COMPONENT, 'doEpsLongPress', error)
    }
  }

  /** 删除收藏 */
  doEraseCollection = async () => {
    const { formhash } = this.subjectFormHTML
    if (!formhash) return

    try {
      this.setState({
        disabled: true
      })

      // 接口状态不可靠 (代理返回 500 时实际也可能已删除), 报错分支由回查的实际收藏状态决定结果
      await userStore.doEraseCollection(
        {
          subjectId: this.subjectId,
          formhash
        },
        this.onEraseCollection,
        this.onEraseCollectionFail
      )
    } catch (error) {
      logger.error(COMPONENT, 'doEraseCollection', error)
      info('删除失败，请重试')
    }

    this.setState({
      disabled: false
    })
  }

  /** 删除后先本地生效并反馈, 再回查纠正 (代理返回 500 时实际也可能已删除) */
  private onEraseCollection = async () => {
    try {
      const { subjectId } = this

      collectionStore.removeCollection(subjectId)
      collectionStore.removeStatus(subjectId)
      userStore.removeCollection(subjectId)
      feedback()

      const status = await this.fetchErasedStatus(subjectId)
      // 回查失败: 保持乐观结果, 不提示也不上报埋点
      if (status === null) return

      if (status) {
        // 回查仍有收藏: 网页提交未真正生效, 恢复本地状态并提示重试
        this.restoreCollection(subjectId, status)
        info('删除未生效，请重试')
        return
      }

      info('已删除收藏')
      t('条目.删除收藏', { subjectId })
    } catch (error) {
      logger.error(COMPONENT, 'doEraseCollection', error)
    }
  }

  /** 删除接口报错: 不提示, 回查实际收藏状态, 已无收藏即视为删除成功 */
  private onEraseCollectionFail = async () => {
    try {
      const { subjectId } = this

      const status = await this.fetchErasedStatus(subjectId)
      if (status === null) return

      if (status) {
        info('删除失败，请重试')
        return
      }

      collectionStore.removeCollection(subjectId)
      collectionStore.removeStatus(subjectId)
      userStore.removeCollection(subjectId)
      t('条目.删除收藏', { subjectId })
    } catch (error) {
      logger.error(COMPONENT, 'doEraseCollection', error)
    }
  }

  /** 回查条目收藏状态: 空串为未收藏, null 为回查失败; 首查已确证收藏时复查失败不降级为未知 */
  private fetchErasedStatus = async (
    subjectId: SubjectId
  ): Promise<CollectionStatus | '' | null> => {
    const read = async () => {
      try {
        const collection = await collectionStore.fetchCollection(subjectId)
        return collection?.status?.type || ('' as const)
      } catch (error) {
        logger.error(COMPONENT, 'doEraseCollection', error)
        return null
      }
    }

    await sleep(1200)
    const first = await read()
    if (first === null || !first) return first

    // 仍显示收藏时复查一次, 覆盖写入延迟
    await sleep(600)
    return (await read()) ?? first
  }

  /** 恢复回查到的收藏状态, collectionStatus 被 removeStatus 清空需单独写回 */
  private restoreCollection = (subjectId: SubjectId, status: CollectionStatus) => {
    collectionStore.setState({
      collectionStatus: {
        [subjectId]: MODEL_COLLECTION_STATUS.getLabel<CollectionStatusCn>(status)
      }
    })
    collectionStore.save('collectionStatus')

    if (String(status) === String(MODEL_COLLECTION_STATUS.getValue('在看'))) {
      userStore.addCollection(subjectId).catch(error => {
        logger.error(COMPONENT, 'doEraseCollection', error)
      })
    }
  }

  /** 翻译简介 */
}
