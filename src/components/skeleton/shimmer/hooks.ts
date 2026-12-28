/*
 * @Author: czy0729
 * @Date: 2026-08-10 23:51:37
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Animated, Platform } from 'react-native'
import { SceneActiveContext } from '@utils/context'
import useNavigation from '@utils/hooks/useNavigation'
import { canPrepareShimmer, subscribeActivity } from './activity'

import type { ShimmerLoop } from './types'

const loops = new Map<number, ShimmerLoop>()
const prepared = new Map<number, ShimmerLoop>()

// 同批首帧按周期预建未启动的进度值, 引用计数在提交后更新。
function prepare(duration: number) {
  const running = loops.get(duration)
  if (running) return running
  let pending = prepared.get(duration)
  if (!pending) {
    pending = { duration, progress: new Animated.Value(0), count: 0 }
    prepared.set(duration, pending)
  }
  return pending
}

function acquire(duration: number) {
  const loop = prepare(duration)
  prepared.delete(duration)
  loops.set(duration, loop)
  loop.count++
  return loop
}

function release(loop: ShimmerLoop) {
  loop.count--
  if (loop.count) return
  loop.animation?.stop()
  loops.delete(loop.duration)
}

function start(loop: ShimmerLoop) {
  if (!loop.count || loop.animation) return
  loop.animation = Animated.loop(
    Animated.timing(loop.progress, {
      toValue: 1,
      duration: loop.duration,
      useNativeDriver: Platform.OS !== 'web',
      isInteraction: false
    })
  )
  loop.animation.start()
}

/** 同周期共享进度, 各实例按自身宽度插值 */
export function useShimmerAnimation(width: number, duration: number) {
  const navigation = useNavigation()
  const sceneActive = useContext(SceneActiveContext)
  const [loop, setLoop] = useState(() =>
    sceneActive && canPrepareShimmer(navigation) ? prepare(duration) : null
  )
  const attached = useRef<ShimmerLoop | null>(null)

  useLayoutEffect(() => {
    if (!sceneActive) {
      setLoop(null)
      return
    }

    let current: ShimmerLoop | null = null
    const unsubscribe = subscribeActivity(navigation, active => {
      if (active === undefined) return
      if (active && !current) current = acquire(duration)
      if (!active && current) {
        release(current)
        current = null
      }
      setLoop(current)
      if (current && attached.current === current) start(current)
    })
    return () => {
      unsubscribe()
      if (current) release(current)
    }
  }, [navigation, sceneActive, duration])

  // 原生节点挂载和系统设置查询的完成顺序不固定。
  useEffect(() => {
    attached.current = loop
    if (loop) start(loop)
    return () => {
      attached.current = null
    }
  }, [loop])

  return useMemo(() => {
    if (!loop || !sceneActive || loop.duration !== duration) return null
    const translateX = loop.progress.interpolate({
      inputRange: [0, 1],
      outputRange: [-width, width]
    })
    return { transform: [{ translateX }] }
  }, [loop, sceneActive, duration, width])
}
