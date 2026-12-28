/*
 * @Author: czy0729
 * @Date: 2026-11-16 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 收藏管理弹窗交互: 打开预填、提交翻面与关闭后章节自动完成
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { BackHandler } from 'react-native'
import { collectionStore, systemStore, userStore } from '@stores'
import { isCollection } from '@stores/collection/common'
import { getStorage, getTimestamp, info } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { logger } from '@utils/dev'
import { H, IOS, MODEL_PRIVATE } from '@constants'
import { createManageModalHandlers } from './handlers'
import { autoCompleteEps, getTypeByAction, openCollection, submitCollection } from './utils'
import { COMPONENT, NAMESPACE_COMMENT, NAMESPACE_PRIVACY } from './ds'

import type { InputInstance } from '@components'
import type { Private } from '@types'
import type { State, UseManageModalArgs } from './types'

function openForm(prev: State, subjectId: State['activeId'], status: State['status']): State {
  const data = collectionStore.collection(subjectId)
  const cached =
    isCollection(data) &&
    data._loaded &&
    data.user?.id &&
    String(data.user.id) === String(userStore.myUserId)
      ? data
      : undefined
  return {
    ...prev,
    activeId: subjectId,
    activeUser: String(userStore.myUserId || ''),
    ratingChanged: false,
    tagsChanged: false,
    statusChanged: false,
    privacyChanged: false,
    focus: false,
    fetching: false,
    submitting: false,
    rating: cached?.rating || 0,
    tags: cached?.tag?.join(' ') || '',
    comment: cached?.comment || '',
    commentChanged: false,
    status: status || cached?.status?.type || '',
    privacy: cached?.private === undefined ? undefined : (String(cached.private) as Private),
    flipLabel: '',
    flipKey: prev.flipKey + 1
  }
}

export function useManageModal({
  visible,
  subjectId,
  status: statusProp = '',
  action,
  onSubmit,
  onClose,
  onAutoCompleteEps,
  flipOnSubmit = false
}: UseManageModalArgs) {
  const [state, setState] = useState<State>(() => {
    const privacy = MODEL_PRIVATE.getValue<Private>('公开')
    const initial: State = {
      activeId: null,
      focus: false,
      fetching: false,
      rating: 0,
      tags: '',
      showTags: systemStore.setting.showTags === true,
      showUserTags: false,
      comment: '',
      commentHistory: [],
      commentChanged: false,
      status: '',
      privacy,
      defaultPrivacy: privacy,
      submitting: false,
      flipLabel: '',
      flipKey: 0
    }
    return visible ? openForm(initial, subjectId, statusProp) : initial
  })

  const activeId = visible ? subjectId : null
  if (state.activeId !== activeId) {
    setState(visible ? openForm(state, subjectId, statusProp) : { ...state, activeId: null })
  }

  const updateState = useCallback(
    (patch: Partial<State> | ((prev: State) => Partial<State>)) =>
      setState(prev => {
        const changes = typeof patch === 'function' ? patch(prev) : patch
        for (const key of Object.keys(changes) as (keyof State)[]) {
          if (prev[key] !== changes[key]) return { ...prev, ...changes }
        }
        return prev
      }),
    []
  )

  const commentRef = useRef<InputInstance>(null)
  const submittedKey = useRef<number | null>(null)
  const submittedRef = useRef(false)
  const closedRef = useRef(false)
  const stateRef = useRef(state)
  useLayoutEffect(() => {
    stateRef.current = state
  }, [state])

  const type = getTypeByAction(action, subjectId)
  const handlers = useMemo(
    () => createManageModalHandlers({ subjectId, stateRef, commentRef, updateState }),
    [subjectId, updateState]
  )
  const { setCommentHistory } = handlers

  const handleFlipEnd = useStableFn((key: number) => {
    if (!visible || closedRef.current || key !== state.flipKey || !state.flipLabel) return
    closedRef.current = true
    onClose?.()
  })

  const privacy = state.privacy ?? state.defaultPrivacy
  const pendingKey = useRef<number | null>(null)
  const handleSubmit = useStableFn(async () => {
    if (!visible || state.flipLabel || state.submitting || pendingKey.current === state.flipKey)
      return
    const { rating, tags, comment, status } = state
    if (!state.activeUser || state.activeUser !== String(userStore.myUserId)) {
      info('登录状态已变化，请重新打开收藏')
      return
    }
    if (!status) {
      info('请选择收藏状态')
      return
    }

    const fields = { rating, tags, status, privacy, comment }
    submittedKey.current = state.flipKey
    setCommentHistory(comment)
    updateState({ ...fields, submitting: true })
    pendingKey.current = state.flipKey
    try {
      await submitCollection({
        values: { subjectId, ...fields },
        action,
        onSubmit,
        onClose,
        flipOnSubmit,
        flipKeyAtSubmit: state.flipKey,
        submittedRef,
        closedRef,
        stateRef,
        updateState
      })
    } finally {
      if (pendingKey.current === state.flipKey) pendingKey.current = null
    }
  })

  const handleClose = useStableFn(() => {
    if (!visible) return
    if (state.commentChanged && state.comment) setCommentHistory(state.comment)
    submittedRef.current = false
    closedRef.current = true
    onClose?.()
  })

  useEffect(() => {
    const { defaultPrivacy } = stateRef.current
    Promise.all([getStorage<string[]>(NAMESPACE_COMMENT), getStorage<Private>(NAMESPACE_PRIVACY)])
      .then(([history, privacy]) => {
        updateState(prev => ({
          commentHistory: prev.commentHistory.length
            ? prev.commentHistory
            : history || prev.commentHistory,
          defaultPrivacy:
            privacy && prev.defaultPrivacy === defaultPrivacy ? privacy : prev.defaultPrivacy
        }))
      })
      .catch(error => logger.error(COMPONENT, 'componentDidMount', error))
  }, [updateState])

  useEffect(() => {
    if (IOS || !visible) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleClose()
      return true
    })
    return () => subscription.remove()
  }, [handleClose, visible])

  useEffect(() => {
    if (!visible) return
    submittedRef.current = false
    closedRef.current = false
    const initial = stateRef.current
    let active = true
    openCollection({
      subjectId,
      statusProp,
      initial,
      isCurrent: () =>
        active &&
        !closedRef.current &&
        submittedKey.current !== initial.flipKey &&
        initial.activeUser === String(userStore.myUserId) &&
        stateRef.current.activeId === subjectId &&
        stateRef.current.flipKey === initial.flipKey,
      handleClose,
      updateState,
      fetchUserTags: async () => {
        // 每种类型一小时最多刷新一次
        const { _loaded } = userStore.tags(type)
        if (getTimestamp() - Number(_loaded || 0) <= H) return
        return userStore.fetchTags(subjectId, type)
      }
    })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 只在打开或切换条目时拉取
  }, [visible, subjectId])

  useEffect(() => {
    if (visible || !submittedRef.current) return
    submittedRef.current = false
    if (
      (systemStore.setting.autoCompleteEps && (type === 'anime' || type === 'real')) ||
      (systemStore.setting.autoCompleteBooks && type === 'book')
    ) {
      const { flipKey } = stateRef.current
      setTimeout(() => {
        if (stateRef.current.flipKey !== flipKey) return
        autoCompleteEps(subjectId, type, onAutoCompleteEps).catch(error =>
          logger.error(COMPONENT, 'autoCompleteEps', error)
        )
      }, 320)
    }
  }, [visible, subjectId, type, onAutoCompleteEps])

  return { ...state, privacy, type, ...handlers, handleSubmit, handleClose, handleFlipEnd }
}
