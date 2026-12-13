/*
 * @Author: czy0729
 * @Date: 2026-09-16 22:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 07:30:00
 *
 * 圆环进度专属 hooks: 不确定态的匀速旋转 (RN 核心 Animated, 原生驱动) 与确定态的分段过渡
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { useActive } from '@utils/hooks'
import { clampPercent, createTransitionQueue } from './utils'
import { INDETERMINATE_PERCENT, SPIN_DURATION } from './ds'

import type { ProgressTransition, SpinInterpolation, UseProgressTransitionOptions } from './types'

/**
 * 不确定态旋转
 *  - 动画全程运行在原生线程 (useNativeDriver), 不占用 JS 帧
 *  - active 变为 false 时停止并复位, 避免退出不确定态后仍在空跑
 *
 * @param active 是否处于不确定态 (拿不到精确进度)
 */
export function useSpin(active: boolean): SpinInterpolation {
  const isActive = useActive()

  const rotate = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (!active || !isActive) return

    const animation = Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: SPIN_DURATION,
        easing: Easing.linear,
        useNativeDriver: true
      })
    )
    animation.start()

    return () => {
      animation.stop()
      rotate.setValue(0)
    }
  }, [active, isActive, rotate])

  return rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  })
}

/**
 * 确定态进度弧的分段过渡: 目标进入串行队列, 当前段播完才接下一段, 中心数字随弧走
 * 挂载后的首个目标直接到位; autoHide 下未收到目标与走满 100% 两个阶段都不渲染
 *
 * @param options.percent 目标进度, null 为不确定态 (跳到四分之一弧)
 */
export function useProgressTransition({
  percent,
  autoHide,
  showText,
  circumference
}: UseProgressTransitionOptions): ProgressTransition {
  // 挂载即显示当前进度
  const initial = percent === null ? INDETERMINATE_PERCENT : clampPercent(percent)
  const [display] = useState(() => new Animated.Value(initial))
  const [displayPercent, setDisplayPercent] = useState(initial)
  // 尚未收到目标, 或已走满 100%
  const [done, setDone] = useState(true)
  const text = useRef(initial)
  const primed = useRef(false)

  const [queue] = useState(() =>
    createTransitionQueue({
      set: value => display.setValue(value),
      run: (to, duration, onEnd) => {
        const animation = Animated.timing(display, {
          toValue: to,
          duration,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false
        })
        animation.start(({ finished }) => onEnd(finished))
        return () => animation.stop()
      },
      onSettled: value => setDone(value === 100)
    })
  )

  useEffect(
    () => () => {
      queue.stop()
    },
    [queue]
  )

  // 中心数字只在取整后变化时触发渲染
  useEffect(() => {
    if (!showText) return

    const id = display.addListener(({ value }) => {
      const next = Math.round(value)
      if (next === text.current) return

      text.current = next
      setDisplayPercent(next)
    })
    return () => display.removeListener(id)
  }, [display, showText])

  useEffect(() => {
    const value = clampPercent(percent === null ? INDETERMINATE_PERCENT : percent)
    if (value < 100) setDone(false)

    // 挂载后的首个目标直接到位
    if (percent === null || !primed.current) {
      primed.current = true
      queue.jump(value)
      return
    }
    queue.push(value)
  }, [percent, queue])

  const dashOffset = useMemo(
    () =>
      display.interpolate({
        inputRange: [0, 100],
        outputRange: [circumference, 0],
        extrapolate: 'clamp'
      }),
    [display, circumference]
  )

  return {
    /** 进度弧的 dashoffset 插值 (0% 隐藏, 100% 整圈) */
    dashOffset,

    /** 中心文案显示的整数进度 (随弧走) */
    displayPercent,

    /** 是否不渲染 (autoHide 下未收到目标, 或已走满 100%) */
    hidden: !!autoHide && done
  }
}
