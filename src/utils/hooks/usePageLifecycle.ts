/*
 * @Author: czy0729
 * @Date: 2025-05-19 23:15:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 00:00:00
 *
 * 页面生命周期回调: 进入 / 聚焦 / 失焦 / 退出, 切页动画完成后回调
 */
import { useCallback } from 'react'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { logger } from '@utils/dev'
import { runWhenIdle } from '@utils/scheduler'
import { createTimerBag } from '@utils/throttle/timer'
import { ANDROID } from '@constants/env'
import useMount from './useMount'

import type { ParamListBase } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

type StackNavigation = NativeStackNavigationProp<ParamListBase>

/** 无入场事件或页面挂载晚于事件时的兜底延迟 */
const ENTER_FALLBACK_DELAY = 650

type Callbacks = {
  /** 进入页面 */
  onEnter?: () => void

  /** 聚焦页面 (再进入下一个页面回退到本页面, 亦会触发) */
  onFocus?: () => void

  /** 进入页面 (切页动画完成) */
  onEnterComplete?: () => void

  /** 页面失去焦点 (进入下一个页面, 前一个页面亦会触发) */
  onBlur?: () => void

  /** 退出页面 */
  onLeave?: () => void

  /** 退出页面 (切页动画完成) */
  onLeaveComplete?: () => void
}

/** 每次挂载只调度一次入场回调 */
export function scheduleEnterComplete(
  navigation: Pick<StackNavigation, 'addListener' | 'isFocused'>,
  callback: () => void
) {
  if (!ANDROID) {
    runWhenIdle(() => {
      setTimeout(callback, 240)
    })
    return
  }

  const timers = createTimerBag()
  let pending = true

  function complete() {
    if (!pending || !navigation.isFocused()) return
    cancel()
    callback()
  }

  function wait() {
    timers.after(ENTER_FALLBACK_DELAY, complete, 'enter')
  }

  const offEnd = navigation.addListener('transitionEnd', event => {
    if (!event.data.closing) complete()
  })
  const offFocus = navigation.addListener('focus', wait)
  const offBlur = navigation.addListener('blur', timers.clear)
  if (navigation.isFocused()) wait()

  function cancel() {
    if (!pending) return
    pending = false
    timers.clear()
    offEnd()
    offFocus()
    offBlur()
  }

  return cancel
}

/** 客户端页面统一生命周期钩子 */
export default function usePageLifecycle(callbacks: Callbacks, id: string) {
  const navigation = useNavigation<StackNavigation>()
  useFocusEffect(
    useCallback(() => {
      if (typeof callbacks?.onFocus === 'function') {
        callbacks.onFocus()
        logger.success(id, 'onFocus')
      }

      if (typeof callbacks?.onBlur === 'function') {
        return () => {
          callbacks.onBlur()
          logger.success(id, 'onBlur')
        }
      }
    }, [callbacks, id])
  )

  useMount(() => {
    if (typeof callbacks?.onEnter === 'function') {
      callbacks.onEnter()
      logger.success(id, 'onEnter')
    }

    let cancelEnter: (() => void) | undefined
    if (typeof callbacks?.onEnterComplete === 'function') {
      cancelEnter = scheduleEnterComplete(navigation, () => {
        callbacks.onEnterComplete()
        logger.success(id, 'onEnterComplete')
      })
    }

    return () => {
      cancelEnter?.()
      if (typeof callbacks?.onLeave === 'function') {
        callbacks.onLeave()
        logger.success(id, 'onLeave')
      }

      if (typeof callbacks?.onLeaveComplete === 'function') {
        runWhenIdle(() => {
          setTimeout(() => {
            callbacks.onLeaveComplete()
            logger.success(id, 'onLeaveComplete')
          }, 240)
        })
      }
    }
  })
}
