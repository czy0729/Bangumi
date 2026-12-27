/*
 * @Author: czy0729
 * @Date: 2022-05-11 19:38:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-31 05:17:24
 */
import { subjectStore, userStore } from '@stores'
import { confirm, info } from '@utils'
import { getBucketId } from '@utils/bucket'
import { logger } from '@utils/dev'
import { t } from '@utils/fetch'
import { resolveWatchedSort } from '@utils/subject/progress'
import { webhookEp } from '@utils/webhooks'
import { MODEL_EP_STATUS, TEXT_MENU_TOPIC } from '@constants'
import { COMPONENT } from '../../ds'
import Collection from './collection'

import type { EpStatus, Navigation } from '@types'
import type { EpsItem } from '../../types'

/** 收视进度更新 */
export default class Progress extends Collection {
  /** 更新收视进度 */
  doUpdateEpStatus = async (value: string, item: EpsItem) => {
    const status = MODEL_EP_STATUS.getValue<EpStatus>(value)
    if (!item?.id || !status) return

    const success: boolean = await userStore
      .doUpdateEpStatus({ id: item.id, status })
      .catch(() => false)
    if (success !== true) {
      info('进度更新未确认，请刷新后重试')
      return
    }

    this.prepareEpsFlip()
    this.refreshProgress()

    webhookEp(
      {
        ...item,
        status,
        batch: false
      },
      this.subject,
      userStore.userInfo
    )

    t('条目.章节菜单操作', {
      title: '更新收视进度',
      subjectId: this.subjectId,
      status
    })
  }

  /**
   * 更新进度相关方法
   *
   * 统一入口: doUpdateEp — 所有需要更新服务端收视进度的操作, 最终都应通过此方法提交
   *   └─ collectionStore.doUpdateSubjectEp → xhr 提交 → 回调中刷新进度 + webhook
   *
   * 普通条目 (动画/三次元):
   *   doUpdateSubjectEp     输入框点「更新」/ 键盘 done → doUpdateEp
   *   doUpdateSubjectWatched 章节按钮点击「看到」→ userStore.doUpdateSubjectWatched (绕过 doUpdateEp)
   *   doEpsSelect           章节长按菜单 → doUpdateSubjectWatched 或 doUpdateEpStatus
   *   doEpsLongPress        章节按钮长按, 切换看过/撤销 → userStore.doUpdateEpStatus (绕过 doUpdateEp)
   *   autoCompleteEps       标记「看过」时自动填满全部集数 → doUpdateEp
   *
   * 书籍条目:
   *   doUpdateBookEp        书籍输入框点「更新」→ doUpdateEp
   *   doUpdateNext          书籍 +1 按钮 → doUpdateEp
   *
   * 注: doUpdateSubjectWatched 和 doUpdateEpStatus 绕过了 doUpdateEp,
   *     回调中手动做了 refreshProgress, 但没有 fetchSubjectFromHTML.
   */

  /** 章节按钮点击「看到」, 批量更新收视进度到该集 (绕过 doUpdateEp, 直接走 userStore) */
  doUpdateSubjectWatched = async (item: EpsItem) => {
    const sort = resolveWatchedSort(this.rawEps, item?.id)
    if (!sort) {
      info('无法确认正篇位置，请刷新章节')
      return
    }

    // [待迁移] 老 API 不支持任何 NSFW 的修改
    if (this.nsfw) return this.doUpdateEp({ eps: sort })

    const success: boolean = await userStore
      .doUpdateSubjectWatched({ subjectId: this.subjectId, sort })
      .catch(() => false)
    if (success !== true) {
      info('进度更新未确认，请刷新后重试')
      return
    }

    this.prepareEpsFlip()
    this.refreshProgress()

    webhookEp(
      {
        ...item,
        status: 'watched',
        batch: true
      },
      this.subject,
      userStore.userInfo
    )
    t('条目.章节菜单操作', {
      title: '批量更新收视进度',
      subjectId: this.subjectId
    })
  }

  /** 章节按钮长按弹出菜单, 根据选择分发到 doUpdateSubjectWatched / doUpdateEpStatus / toEp / toPlay */
  doEpsSelect = async (value: string, item: EpsItem, navigation?: Navigation) => {
    try {
      // iOS 是本集讨论, 安卓是 (+N)...
      if (value.includes(TEXT_MENU_TOPIC) || value.includes('(+')) {
        this.toEp(item, navigation)
        return
      }

      if (value === '正版播放') {
        this.toPlay(item)
        return
      }

      if (value === '添加提醒') {
        this.doSaveCalenderEvent(item)
        return
      }

      // 未收藏不能更改进度
      const { status = { name: '未收藏' } } = this.collection
      if (status.name !== '未收藏') {
        const status = MODEL_EP_STATUS.getValue<EpStatus>(value)
        if (status) {
          this.doUpdateEpStatus(value, item)
          return
        }

        if (value === '看到') {
          if (item?.sort > 24) {
            confirm(`确认看到第 ${item.sort} 话？`, () => {
              this.doUpdateSubjectWatched(item)
            })
            return
          }

          this.doUpdateSubjectWatched(item)
          return
        }

        return
      }

      info('收藏了才能管理哦')
    } catch (error) {
      logger.error(COMPONENT, 'doEpsSelect', error)
    }
  }

  /** 书籍 +1 按钮, 将 chap 或 vol 自增后提交 → doUpdateEp */
  doUpdateNext = async (name: 'chap' | 'vol') => {
    const current = this.state[name]
    const next = Number(current) + 1
    if (!/^\d+$/.test(String(current)) || !Number.isSafeInteger(next)) {
      info('请先填写当前进度')
      return
    }

    this.doUpdateEp(name === 'chap' ? { eps: next } : { vol: next }, true)

    t('条目.更新书籍下一个章节', {
      subjectId: this.subjectId
    })
  }

  /** 书籍输入框点「更新」, 提交当前 chap 和 vol → doUpdateEp */
  doUpdateBookEp = async () => {
    const { chap, vol } = this.state
    const eps = /^\d+$/.test(String(chap)) ? chap : undefined
    const vols = /^\d+$/.test(String(vol)) ? vol : undefined
    if (eps === undefined && vols === undefined) {
      info('请先填写当前进度')
      return
    }

    this.doUpdateEp({ eps, vol: vols }, true)

    t('条目.更新书籍章节', {
      subjectId: this.subjectId
    })
  }

  /** 普通条目输入框点「更新」/ 键盘 done, 提交当前 watchedEps → doUpdateEp */
  doUpdateSubjectEp = async (value?: string) => {
    const eps = value ?? this.state.watchedEps
    if (!/^\d+$/.test(String(eps))) {
      info('请先填写当前进度')
      return
    }

    this.doUpdateEp({ eps })

    t('条目.输入框更新章节', {
      subjectId: this.subjectId
    })
  }

  /** 标记「看过」时自动填满全部集数 (动画取 totalEps, 书籍取 totalChap/totalVol) → doUpdateEp */
  autoCompleteEps = async () => {
    const last = getBucketId(this.subjectId)
    const STATE_KEY = `subjectFormHTML${last}` as const
    await subjectStore.init(STATE_KEY)

    if (this.type === '动画' || this.type === '三次元') {
      const eps =
        Number(subjectStore.subjectFormHTML(this.subjectId)?.totalEps) ||
        Number((await subjectStore.fetchSubjectFromHTML(this.subjectId))?.totalEps)
      if (eps) {
        this.doUpdateEp({ eps })
        return
      }
    }

    if (this.type === '书籍') {
      const book = (await subjectStore.fetchSubjectFromHTML(this.subjectId))?.book
      const eps = Number(book?.totalChap) || undefined
      const vol = Number(book?.totalVol) || undefined
      if (eps || vol) {
        this.doUpdateEp({ eps, vol })
        return
      }
    }
  }

  /** 章节更新统一入口, 所有进度更新最终汇聚于此, 提交到 collectionStore 并刷新本地状态 */
}
