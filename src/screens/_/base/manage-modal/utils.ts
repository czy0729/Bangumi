/*
 * @Author: czy0729
 * @Date: 2026-11-16 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-16 12:00:00
 *
 * 收藏管理弹窗工具函数: 类型推导 / 打开填充 / 提交流程 / 章节自动完成
 */
import { collectionStore, subjectStore, userStore } from '@stores'
import { isCollection, isNotCollected } from '@stores/collection/common'
import { alert, confirm, HTMLDecode, info, navigationReference } from '@utils'
import { getBucketId } from '@utils/bucket'
import { logger } from '@utils/dev'
import { MODEL_COLLECTION_STATUS, MODEL_SUBJECT_TYPE } from '@constants'
import i18n from '@constants/i18n'
import { COMPONENT } from './ds'

import type { SubjectActions, SubjectId, SubjectType } from '@types'
import type { State, UseManageModalArgs } from './types'

/** 由 action 与条目类型推导 SubjectType (区别于 @utils 的标签 → 颜色 getType) */
export function getTypeByAction(action: SubjectActions, subjectId: SubjectId): SubjectType {
  if (action === '听') return 'music'
  if (action === '玩') return 'game'
  if (action === '读') return 'book'
  return MODEL_SUBJECT_TYPE.getLabel<SubjectType>(subjectStore.type(subjectId))
}

/** 打开弹窗: 拉取最新收藏信息填充表单, 处理授权失效与本地缓存清理 */
export async function openCollection({
  subjectId,
  statusProp,
  handleClose,
  initial,
  isCurrent,
  updateState,
  fetchUserTags
}: {
  subjectId: UseManageModalArgs['subjectId']
  statusProp: UseManageModalArgs['status']
  handleClose: () => void
  initial: State
  isCurrent: () => boolean
  updateState: (patch: Partial<State> | ((prev: State) => Partial<State>)) => void
  fetchUserTags: () => Promise<unknown> | undefined
}) {
  const userId = userStore.myUserId
  try {
    const response = await collectionStore.fetchCollection(subjectId)
    if (!isCurrent() || !userId || userId !== userStore.myUserId) return
    const result =
      response?.code === 404 ? await collectionStore.readCollectionV0(subjectId) : response
    if (!isCurrent() || userId !== userStore.myUserId) return

    if (result?.error && result?.error?.includes?.('token')) {
      // 提前告知授权信息失效
      const navigation = navigationReference()
      const content = '登录状态已过期，请重新登录'
      if (navigation) {
        confirm(
          content,
          () => {
            if (!isCurrent()) return
            handleClose()

            setTimeout(() => {
              navigation.push('LoginV2')
            }, 400)
          },
          '警告',
          undefined,
          `去${i18n.login()}`
        )
      } else {
        alert(content)
      }
      return
    }
    const empty = isNotCollected(result)
    if (empty) {
      collectionStore.removeCollection(subjectId)
      collectionStore.removeStatus(subjectId)
      userStore.removeCollection(subjectId)
    } else if (!isCollection(result) || String(result.user?.id) !== String(userId)) {
      return
    }

    // 提交资格和字段同一次更新，避免先放行再回填。
    updateState(prev => {
      if (prev.flipKey !== initial.flipKey || prev.activeId !== subjectId) return {}
      const patch: Partial<State> = { readyUser: String(userId) }
      if (prev.rating === initial.rating) patch.rating = empty ? 0 : result.rating
      if (prev.tags === initial.tags) patch.tags = empty ? '' : result.tag.join(' ')
      if (!prev.commentChanged) patch.comment = empty ? '' : result.comment
      if (!statusProp && prev.status === initial.status)
        patch.status = empty ? '' : result.status.type
      if (prev.privacy === initial.privacy) {
        patch.privacy = empty ? undefined : (String(result.private) as State['privacy'])
      }

      return patch
    })

    await fetchUserTags()
  } catch (error) {
    // 存量加固: fetchCollection 网络异常会 throw, 避免弹窗停留在空表单且无日志
    logger.error(COMPONENT, 'openCollection', error)
  }
}

/**
 * 提交收藏流程: 失败提示不关窗; 成功后按入口翻面并播完关窗
 *
 * @param flipKeyAtSubmit 提交时的弹窗代际, 打开弹窗会递增, 等待期内被关闭重开即视为放弃上一会话
 */
export async function submitCollection({
  values,
  action,
  onSubmit,
  onClose,
  flipOnSubmit,
  flipKeyAtSubmit,
  submittedRef,
  closedRef,
  stateRef,
  updateState
}: {
  values: {
    subjectId: UseManageModalArgs['subjectId']
    rating: number
    tags: string
    status: UseManageModalArgs['status']
    privacy: State['privacy']
    comment: string
  }
  action: SubjectActions
  onSubmit: UseManageModalArgs['onSubmit']
  onClose: UseManageModalArgs['onClose']
  flipOnSubmit: boolean
  flipKeyAtSubmit: number
  submittedRef: { current: boolean }
  closedRef: { current: boolean }
  stateRef: { current: State }
  updateState: (patch: Partial<State> | ((prev: State) => Partial<State>)) => void
}) {
  const { subjectId } = values

  submittedRef.current = false
  closedRef.current = false

  try {
    const result = await onSubmit({
      ...values,
      comment: HTMLDecode(values.comment || '')
    })

    // 会话代际守卫: 等待期间弹窗被关闭重开 (flipKey 递增) 即视为放弃上一会话, 后续翻面 / 提示 / 关窗一并跳过
    if (stateRef.current.flipKey !== flipKeyAtSubmit) return

    // 失败 / 结果未确认: 统一在此提示, 不关弹窗, 可直接重试; 提交中已被用户主动放弃的只记日志 (弹窗已关, 无处重试)
    if (result === false || result === 'failed') {
      submittedRef.current = false
      if (!closedRef.current) info('更新失败，请重试')
      return
    }

    if (result !== true && result !== 'success') {
      if (!closedRef.current) info('已提交，结果未确认，请稍后刷新查看')
      return
    }
    if (closedRef.current || stateRef.current.activeId !== subjectId) return
    submittedRef.current = values.status === 'collect'

    // 成功: 需要翻面反馈的入口, 取最新真实收藏状态后提交按钮翻面 (更新 → 真实状态) + 震动;
    // 等待期内被用户主动关闭的放弃翻面 (数据同步由入口自行完成)
    if (flipOnSubmit && !closedRef.current) {
      let realStatus = ''
      try {
        const latest = await collectionStore.fetchCollection(subjectId)
        realStatus = latest?.status?.type
          ? MODEL_COLLECTION_STATUS.getLabel(latest.status.type)
          : ''
      } catch (error) {
        // 回查失败不影响已成功的提交, 退化为通用文案
        logger.error(COMPONENT, 'handleSubmit', error)
      }

      if (closedRef.current || stateRef.current.flipKey !== flipKeyAtSubmit) return
      updateState({
        flipLabel: realStatus ? realStatus.replace('看', action) : '已更新'
      })
      return
    }

    // 翻面入口播完再关弹窗, 其余入口立即关
    if (!closedRef.current) onClose?.()
  } catch (error) {
    if (stateRef.current.flipKey !== flipKeyAtSubmit) return
    // 入口实现异常的兜底: 复位标记避免残留导致关闭弹窗时误触发章节自动完成
    submittedRef.current = false
    logger.error(COMPONENT, 'handleSubmit', error)
    if (!closedRef.current) info('更新失败，请重试')
  } finally {
    if (stateRef.current.flipKey === flipKeyAtSubmit) {
      updateState({
        submitting: false
      })
    }
  }
}

/** 看、读过时自动完成所有进度、话数、卷数 */
export async function autoCompleteEps(
  subjectId: SubjectId,
  type: SubjectType,
  onAutoCompleteEps?: () => void
) {
  const userId = userStore.myUserId
  const response = await collectionStore.fetchCollection(subjectId)
  const result =
    response?.code === 404 ? await collectionStore.readCollectionV0(subjectId) : response
  if (
    !userId ||
    userId !== userStore.myUserId ||
    !isCollection(result) ||
    String(result.user?.id) !== String(userId) ||
    result.status.type !== 'collect'
  )
    return

  // 通常在条目页中
  if (typeof onAutoCompleteEps === 'function') return onAutoCompleteEps()

  // 通常在列表项中
  const last = getBucketId(subjectId)
  const STATE_KEY = `subjectFormHTML${last}` as const
  await subjectStore.init(STATE_KEY)

  const updateEps = (data: { watchedEps?: number; watchedVols?: number }) => {
    if (userId !== userStore.myUserId) return
    const values: Parameters<typeof collectionStore.doUpdateSubjectEp>[0] = {
      subjectId,
      noConsole: true
    }
    if (Number.isSafeInteger(data.watchedEps) && data.watchedEps > 0)
      values.watchedEps = data.watchedEps
    if (Number.isSafeInteger(data.watchedVols) && data.watchedVols > 0)
      values.watchedVols = data.watchedVols
    if (values.watchedEps || values.watchedVols) collectionStore.doUpdateSubjectEp(values)
  }

  if (type === 'anime' || type === 'real') {
    const totalEps =
      Number(subjectStore.subjectFormHTML(subjectId)?.totalEps) ||
      Number((await subjectStore.fetchSubjectFromHTML(subjectId))?.totalEps)
    updateEps({ watchedEps: totalEps || undefined })
  } else if (type === 'book') {
    const book = (await subjectStore.fetchSubjectFromHTML(subjectId))?.book
    updateEps({
      watchedEps: Number(book?.totalChap) || undefined,
      watchedVols: Number(book?.totalVol) || undefined
    })
  }
}
