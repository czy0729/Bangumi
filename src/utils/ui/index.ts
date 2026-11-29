/*
 * @Author: czy0729
 * @Date: 2019-05-07 19:45:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 06:41:31
 */
import { Alert, Clipboard, findNodeHandle, NativeModules, Vibration } from 'react-native'
import { WEB } from '@constants/device'
import { IOS } from '@constants/env'
import { FROZEN_FN } from '@constants/init'
import { syncS2T, syncSystemStore } from '../async'
import { log } from './utils'

import type { AlertButton, ViewInstance } from 'react-native'
import type { ActionSheetConfig, ActionSheetConfigOptions } from '@components/action-sheet'
import type { TimerRef } from '@types'

export { scrollToX } from './scroll-to-x'

/**
 * expo-haptics 与 Portal 组件较重, 函数内懒加载
 * - haptics: Android 启动链不再求值 (iOS 经 hold-menu 仍在链上, 已在该处单独懒加载)
 * - Portal: 打断 utils→components 反向耦合, 双向均不再强制全量求值
 */
function syncPortal(): typeof import('@components/portal')['Portal'] {
  return (require('@components/portal') as typeof import('@components/portal')).Portal
}

function syncHaptics(): typeof import('expo-haptics') {
  return require('expo-haptics') as typeof import('expo-haptics')
}

function syncSpeech(): typeof import('expo-speech') {
  return require('expo-speech') as typeof import('expo-speech')
}

/**
 * Loading 指示器
 * @param text 内容
 * @param time 指示器持续多少秒, 默认 0s
 * @param delay 延迟多少毫秒后显示, 默认 1000ms
 * @returns fn 取消函数
 */
export function loading(text: string = '加载中...', time: number = 0, delay: number = 1000) {
  let toastId: number
  let timerId: TimerRef = setTimeout(() => {
    timerId = null
    const { Toast } = require('@components/toast') as {
      Toast: { loading: (content: string, duration: number, onClose: () => void) => number }
    }
    toastId = Toast.loading(syncS2T(text), time, () => {
      if (toastId) syncPortal().remove(toastId)
    })
  }, delay)

  return () => {
    if (timerId !== null) clearTimeout(timerId)
    if (toastId) syncPortal().remove(toastId)
  }
}

/** 轻震动反馈 */
export function feedback(light?: boolean) {
  if (WEB) return

  const { vibration } = syncSystemStore().setting
  if (!vibration) return

  log('feedback', 'vibration', light ? 'light' : '')

  if (IOS) {
    const Haptics = syncHaptics()
    if (light) {
      Haptics.selectionAsync()
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
  } else {
    Vibration.vibrate(light ? 2 : 4)
  }
}

/** 确定框 */
export function confirm(
  content: string,
  onPress: () => void = FROZEN_FN,
  title: string = '警告',
  onCancelPress: () => void = FROZEN_FN,
  confirmText: string = '确定',
  cancelText: string = '取消',
  dangerous: boolean = false
) {
  const alertTitle = syncS2T(title)
  const alertContent = syncS2T(content)
  const confirmButton: AlertButton = {
    text: syncS2T(confirmText),
    onPress
  }
  if (dangerous) confirmButton.style = 'destructive'
  const alertParams: AlertButton[] = [
    {
      text: syncS2T(cancelText),
      style: 'cancel',
      onPress: onCancelPress
    },
    confirmButton
  ]

  if (WEB) {
    setTimeout(() => {
      if (window.confirm(`${alertTitle}：${alertContent}`)) {
        onPress()
      } else {
        onCancelPress()
      }
    }, 80)
    return
  }

  // iOS 有时候在 popover 里面询问, 会触发屏幕假死, 需要延迟一下让菜单消失了再执行
  if (IOS) {
    setTimeout(() => {
      Alert.alert(alertTitle, alertContent, alertParams)
    }, 80)
    return
  }

  Alert.alert(alertTitle, alertContent, alertParams)
}

/** 危险确定框 */
export function confirmDanger(
  content: string,
  onPress: () => void = FROZEN_FN,
  title: string = '警告',
  onCancelPress: () => void = FROZEN_FN,
  confirmText: string = '确定',
  cancelText: string = '取消'
) {
  confirm(content, onPress, title, onCancelPress, confirmText, cancelText, true)
}

/** 提示 */
export function alert(content: string, title: string = '提示') {
  const alertTitle = syncS2T(title)
  const alertContent = syncS2T(content)
  const alertParams = [
    {
      text: syncS2T('确定'),
      onPress: FROZEN_FN
    }
  ]

  if (WEB) {
    setTimeout(() => {
      window.alert(`${alertTitle}：\n${alertContent}`)
    }, 80)
    return
  }

  // iOS 有时候在 popover 里面询问, 会触发屏幕假死, 需要延迟一下让菜单消失了再执行
  if (IOS) {
    setTimeout(() => {
      Alert.alert(alertTitle, alertContent, alertParams)
    }, 80)
    return
  }

  Alert.alert(alertTitle, alertContent, alertParams)
}

/** 轻提示 */
export function info(
  content: string | number = '网络错误',
  duration: number = 2.4,
  onClose: () => void = FROZEN_FN,
  mask: boolean = false
) {
  const { Toast } = require('@components/toast') as {
    Toast: { info: (content: string, duration: number, onClose: () => void, mask: boolean) => void }
  }
  Toast.info(syncS2T(String(content)), duration, onClose, mask)
}

/**
 * 显示 ActionSheet
 */
export function showActionSheet(
  options: string[] | readonly string[] = [],
  callback: (index: number) => void = () => {},
  { title, message, cancelButtonIndex, destructiveButtonIndex }: ActionSheetConfigOptions = {}
) {
  const { ActionSheetStatic } = require('@components/action-sheet') as {
    ActionSheetStatic: {
      showActionSheetWithOptions: (
        config: ActionSheetConfig,
        callback: (index: number) => void
      ) => void
    }
  }
  ActionSheetStatic.showActionSheetWithOptions(
    {
      title,
      message,
      options: [...options],
      cancelButtonIndex,
      destructiveButtonIndex
    },
    index => {
      // 取消 / 点遮罩 / 返回键时原生会回调 -1, 统一在这里过滤
      // 否则调用方按有效索引处理 (如 `index < list.length`) 会取到 undefined 并抛错
      if (index < 0) return

      callback(index)
    }
  )
}

/** 显示 ImageViewer */
export function showImageViewer(
  imageUrls: readonly {
    url?: string
    _url?: string
    headers?: Record<string, string>
  }[] = [],
  index: number = 0,
  mini: boolean = false,
  useRN: boolean = false
) {
  if (!Array.isArray(imageUrls) || imageUrls.length === 0) return

  syncSystemStore().showImageViewer(imageUrls, index, mini, useRN)
}

/** 隐藏 ImageViewer */
export function closeImageViewer() {
  syncSystemStore().closeImageViewer()
}

/** 安卓原生切换白天黑夜标志, 用于动态改变原生弹窗主题颜色 */
export function androidDayNightToggle(isDark?: boolean) {
  if (IOS || WEB) return

  const DayNight = NativeModules.DayNight as { setDarkMode: (mode: number) => void }
  DayNight.setDarkMode(isDark ? 2 : 1)
}

/** 复制到剪贴板 */
export function copy(val: string | number, message: boolean | string = true, ms?: number) {
  const string = String(val)
  Clipboard.setString(string)

  if (message === true) {
    info('已复制', ms)
  } else if (typeof message === 'string') {
    info(message, ms)
  }

  feedback()
  log('copy', string)
}

/** ScrollView 中滑动到 View 的位置 */
export function scrollToView(
  viewRef: {
    measure: ViewInstance['measure']
    measureLayout: ViewInstance['measureLayout']
  },
  scrollViewRef: {
    scrollTo: (options: { y: number; animated: boolean }) => void
  },
  callback?: () => void
) {
  if (!viewRef || !scrollViewRef) return false

  const scrollTo = (y: number) => {
    scrollViewRef.scrollTo({
      y,
      animated: true
    })

    if (typeof callback === 'function') {
      setTimeout(() => {
        callback()
      }, 240)
    }
  }

  if (IOS || WEB) {
    viewRef.measure((_x, y) => {
      scrollTo(y)
    })
  } else {
    viewRef.measureLayout(
      findNodeHandle(scrollViewRef as unknown as React.Component) as number,
      (_x, y) => {
        scrollTo(y)
      }
    )
  }

  return true
}

/**
 * 朗读日语文本
 * - iOS: 使用系统日语音色 Kyoko
 * - Android: 依赖系统 TTS 引擎 (如 Google 文字转语音 + 日语语音包), 优先选用增强音色;
 *   缺少日语音色时轻提示引导安装
 * - expo-speech 涉及原生模块, 函数内懒加载
 */
export async function speak(text: string) {
  if (!text) return

  try {
    const Speech = syncSpeech()

    if (IOS) {
      Speech.speak(text, {
        voice: 'com.apple.voice.compact.ja-JP.Kyoko',
        language: 'ja-JP'
      })
    } else if (WEB) {
      Speech.speak(text, { language: 'ja-JP' })
    } else {
      const voices = await Speech.getAvailableVoicesAsync()
      const jaVoices = voices.filter(voice => String(voice.language || '').startsWith('ja'))
      const voice =
        jaVoices.find(item => String(item.quality).toLowerCase() === 'enhanced') || jaVoices[0]

      if (voice) {
        Speech.speak(text, {
          language: 'ja-JP',
          voice: voice.name
        })
      } else {
        info('未检测到日语系统语音，请安装文字转语音引擎 (如 Google 文字转语音) 并下载日语语音包')
        log('speak', 'no ja voice', voices.length)
        return
      }
    }

    log('speak', text)
  } catch (error) {
    log('speak', 'error', error)
  }
}
