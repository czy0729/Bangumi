/*
 * @Author: czy0729
 * @Date: 2026-12-19 06:45:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 06:57:12
 *
 * wrapped 网页 rAF 暂停与恢复控制
 */
import { useCallback, useEffect, useRef } from 'react'
import { useActive } from '@utils/hooks'

import type { UseWrappedPauseOptions, UseWrappedPauseResult } from '../types'

/** 点击跳转时等待网页确认暂停的最大时间 */
const PAUSE_ACK_TIMEOUT = 120

/** 切页动画结束到恢复网页渲染之间的延迟 */
const TRANSITION_RESUME_DELAY = 150

/** 未收到 transitionEnd 时 focus 后的兜底恢复延迟 */
const FOCUS_RESUME_FALLBACK_DELAY = 650

export function useWrappedPause({
  enabled,
  navigation,
  webViewRef
}: UseWrappedPauseOptions): UseWrappedPauseResult {
  const active = useActive()
  const activeRef = useRef(active)
  const focusedRef = useRef(active)
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const focusFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingNavigateRef = useRef<(() => void) | null>(null)
  const pendingNavigateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  const clearResumeTimers = useCallback(() => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current)
      resumeTimerRef.current = null
    }
    if (focusFallbackTimerRef.current) {
      clearTimeout(focusFallbackTimerRef.current)
      focusFallbackTimerRef.current = null
    }
  }, [])

  const clearPendingNavigate = useCallback(() => {
    if (pendingNavigateTimerRef.current) {
      clearTimeout(pendingNavigateTimerRef.current)
      pendingNavigateTimerRef.current = null
    }
    pendingNavigateRef.current = null
  }, [])

  const setWebViewPaused = useCallback(
    (paused: boolean) => {
      if (!enabled) return

      webViewRef.current?.injectJavaScript(
        `window.__wrappedSetPaused && window.__wrappedSetPaused(${paused ? 'true' : 'false'});true;`
      )
    },
    [enabled, webViewRef]
  )

  const pause = useCallback(() => {
    if (!enabled) return

    clearResumeTimers()
    setWebViewPaused(true)
  }, [clearResumeTimers, enabled, setWebViewPaused])

  const resume = useCallback(() => {
    if (!enabled || !focusedRef.current || !activeRef.current) return

    clearResumeTimers()
    setWebViewPaused(false)
  }, [clearResumeTimers, enabled, setWebViewPaused])

  /** 等切页动画结束, 再延迟恢复渲染 */
  const scheduleResumeAfterTransition = useCallback(() => {
    if (!enabled) return

    clearResumeTimers()
    resumeTimerRef.current = setTimeout(() => {
      resumeTimerRef.current = null
      if (!focusedRef.current || !activeRef.current) return
      setWebViewPaused(false)
    }, TRANSITION_RESUME_DELAY)
  }, [clearResumeTimers, enabled, setWebViewPaused])

  /** 未收到 transitionEnd 时的兜底恢复 */
  const scheduleResumeFallback = useCallback(() => {
    if (!enabled) return

    if (focusFallbackTimerRef.current) {
      clearTimeout(focusFallbackTimerRef.current)
      focusFallbackTimerRef.current = null
    }
    focusFallbackTimerRef.current = setTimeout(() => {
      focusFallbackTimerRef.current = null
      if (!focusedRef.current || !activeRef.current) return
      setWebViewPaused(false)
    }, FOCUS_RESUME_FALLBACK_DELAY)
  }, [enabled, setWebViewPaused])

  /** 网页确认已暂停后执行挂起回调 */
  const flushPendingNavigate = useCallback(() => {
    const pending = pendingNavigateRef.current
    if (!pending) return

    pendingNavigateRef.current = null
    if (pendingNavigateTimerRef.current) {
      clearTimeout(pendingNavigateTimerRef.current)
      pendingNavigateTimerRef.current = null
    }
    pending()
  }, [])

  useEffect(() => {
    return () => {
      clearResumeTimers()
      clearPendingNavigate()
    }
  }, [clearPendingNavigate, clearResumeTimers])

  useEffect(() => {
    if (!enabled) {
      focusedRef.current = active
      return
    }

    if (!active) {
      focusedRef.current = false
      pause()
      return
    }

    focusedRef.current = true
    scheduleResumeFallback()
    return clearResumeTimers
  }, [active, clearResumeTimers, enabled, pause, scheduleResumeFallback])

  useEffect(() => {
    if (!enabled) return

    const navigationAny = navigation as {
      addListener?: (
        event: string,
        callback: (event?: { data?: { closing?: boolean } }) => void
      ) => () => void
    }
    if (typeof navigationAny?.addListener !== 'function') return

    const offFocus = navigationAny.addListener('focus', () => {
      if (!activeRef.current) return
      focusedRef.current = true
      // focus 触发时切页动画刚开始, 先只挂兜底, 等 transitionEnd 再延迟恢复
      scheduleResumeFallback()
    })
    const offBlur = navigationAny.addListener('blur', () => {
      focusedRef.current = false
      pause()
    })
    const offTransitionEnd = navigationAny.addListener('transitionEnd', event => {
      if (event?.data?.closing !== false || !focusedRef.current || !activeRef.current) return
      scheduleResumeAfterTransition()
    })
    return () => {
      if (typeof offFocus === 'function') offFocus()
      if (typeof offBlur === 'function') offBlur()
      if (typeof offTransitionEnd === 'function') offTransitionEnd()
    }
  }, [enabled, navigation, pause, scheduleResumeAfterTransition, scheduleResumeFallback])

  /** 等网页暂停回执后再执行回调 */
  const pauseThenRun = useCallback(
    (callback: () => void) => {
      if (!enabled) {
        callback()
        return
      }
      if (pendingNavigateRef.current) return

      pendingNavigateRef.current = callback
      pendingNavigateTimerRef.current = setTimeout(() => {
        pendingNavigateTimerRef.current = null
        flushPendingNavigate()
      }, PAUSE_ACK_TIMEOUT)
      pause()
    },
    [enabled, flushPendingNavigate, pause]
  )

  /** 处理网页 paused 回执 */
  const handlePausedMessage = useCallback(
    (paused?: boolean) => {
      if (!enabled || paused !== true) return
      flushPendingNavigate()
    },
    [enabled, flushPendingNavigate]
  )

  /** 网页加载完成后若页面未聚焦则暂停 */
  const pauseIfInactive = useCallback(() => {
    if (!enabled || focusedRef.current) return
    pause()
  }, [enabled, pause])

  return {
    /** 立即暂停网页渲染 */
    pause,

    /** 立即恢复网页渲染 */
    resume,

    /** 等网页暂停回执后再执行回调 */
    pauseThenRun,

    /** 处理网页 paused 回执 */
    handlePausedMessage,

    /** 网页加载完成后若页面未聚焦则暂停 */
    pauseIfInactive
  }
}
