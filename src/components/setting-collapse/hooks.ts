/*
 * @Author: czy0729
 * @Date: 2026-12-31 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 关联设置展开容器
 */
import { useEffect, useRef, useState } from 'react'
import { isAnimationDisabled } from '@utils'
import { useStableFn } from '@utils/hooks'
import {
  CLOSE_HEIGHT,
  CLOSE_OPACITY,
  CLOSE_TRANSLATE,
  EXPAND_HEIGHT,
  EXPAND_OPACITY,
  EXPAND_TRANSLATE,
  EXPAND_TRANSLATE_Y
} from './ds'
import { easeInOutCubic, easeOutCubic } from './utils'

import type { LayoutChangeEvent } from 'react-native'
import type { Props } from './types'

type Segment = {
  to: number
  duration: number
  delay?: number
}

type Animation = {
  height: Segment
  opacity?: Segment
  translateY?: Segment
  easing: (progress: number) => number
  onDone?: () => void
}

type Viewport = {
  height: number | null
  opacity: number
  translateY: number
}

export function useSettingCollapse({ expanded }: Pick<Props, 'expanded'>) {
  const disabled = isAnimationDisabled()
  const [mounted, setMounted] = useState(expanded)
  const [viewport, setViewport] = useState<Viewport>({
    height: expanded ? null : 0,
    opacity: expanded ? 1 : 0,
    translateY: expanded ? 0 : EXPAND_TRANSLATE_Y
  })
  const mountedRef = useRef(expanded)
  const expandedRef = useRef(expanded)
  const previousRef = useRef(expanded)
  const initialPendingRef = useRef(expanded)
  const openingRef = useRef(false)
  const measuredRef = useRef(0)
  const heightRef = useRef(0)
  const opacityRef = useRef(expanded ? 1 : 0)
  const translateRef = useRef(expanded ? 0 : EXPAND_TRANSLATE_Y)
  const frameRef = useRef<number | null>(null)
  const animationRef = useRef(0)
  const aliveRef = useRef(true)

  mountedRef.current = mounted
  expandedRef.current = expanded

  const stopAnimation = useStableFn(() => {
    animationRef.current += 1
    if (frameRef.current != null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
  })

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
      stopAnimation()
    }
  }, [stopAnimation])

  const finishCollapse = useStableFn(() => {
    if (!aliveRef.current || expandedRef.current) return
    mountedRef.current = false
    setMounted(false)
  })

  const animate = useStableFn(({ height, opacity, translateY, easing, onDone }: Animation) => {
    stopAnimation()
    const token = animationRef.current
    const fromHeight = heightRef.current
    const fromOpacity = opacityRef.current
    const fromTranslate = translateRef.current

    const commit = (nextHeight: number, nextOpacity: number, nextTranslate: number) => {
      heightRef.current = nextHeight
      opacityRef.current = nextOpacity
      translateRef.current = nextTranslate
      setViewport({
        height: nextHeight,
        opacity: nextOpacity,
        translateY: nextTranslate
      })
    }

    if (disabled || height.duration <= 0) {
      commit(height.to, opacity?.to ?? fromOpacity, translateY?.to ?? fromTranslate)
      onDone?.()
      return
    }

    const totalDuration = Math.max(
      height.duration + (height.delay ?? 0),
      opacity ? opacity.duration + (opacity.delay ?? 0) : 0,
      translateY ? translateY.duration + (translateY.delay ?? 0) : 0
    )
    const interpolate = (from: number, segment: Segment | undefined, elapsed: number) => {
      if (!segment) return from
      const delay = segment.delay ?? 0
      if (elapsed <= delay) return from
      const progress = Math.min(1, (elapsed - delay) / Math.max(1, segment.duration))
      return from + (segment.to - from) * easing(progress)
    }

    const start = Date.now()
    const tick = () => {
      if (token !== animationRef.current || !aliveRef.current) return
      const elapsed = Date.now() - start
      const nextHeight = interpolate(fromHeight, height, elapsed)
      const nextOpacity = interpolate(fromOpacity, opacity, elapsed)
      const nextTranslate = interpolate(fromTranslate, translateY, elapsed)
      commit(nextHeight, nextOpacity, nextTranslate)
      if (elapsed < totalDuration) {
        frameRef.current = requestAnimationFrame(tick)
        return
      }

      frameRef.current = null
      commit(height.to, opacity?.to ?? nextOpacity, translateY?.to ?? nextTranslate)
      onDone?.()
    }
    frameRef.current = requestAnimationFrame(tick)
  })

  const startOpen = useStableFn((contentHeight: number) => {
    openingRef.current = false
    measuredRef.current = contentHeight
    animate({
      height: { to: contentHeight, duration: EXPAND_HEIGHT.duration },
      opacity: { to: 1, duration: EXPAND_OPACITY.duration, delay: EXPAND_OPACITY.delay },
      translateY: {
        to: 0,
        duration: EXPAND_TRANSLATE.duration,
        delay: EXPAND_TRANSLATE.delay
      },
      easing: easeOutCubic
    })
  })

  const startClose = useStableFn(() => {
    openingRef.current = false
    if (initialPendingRef.current) {
      initialPendingRef.current = false
      setViewport(prev => ({ ...prev, height: prev.height ?? heightRef.current }))
    }
    animate({
      height: { to: 0, duration: CLOSE_HEIGHT },
      opacity: { to: 0, duration: CLOSE_OPACITY },
      translateY: { to: EXPAND_TRANSLATE_Y, duration: CLOSE_TRANSLATE },
      easing: easeInOutCubic,
      onDone: finishCollapse
    })
  })

  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    const nextHeight = event.nativeEvent.layout.height
    if (!Number.isFinite(nextHeight) || nextHeight <= 0 || !aliveRef.current) return
    if (initialPendingRef.current) {
      initialPendingRef.current = false
      measuredRef.current = nextHeight
      heightRef.current = nextHeight
      setViewport({
        height: nextHeight,
        opacity: opacityRef.current,
        translateY: translateRef.current
      })
      return
    }
    if (!expandedRef.current) {
      measuredRef.current = nextHeight
      return
    }
    if (openingRef.current) {
      startOpen(nextHeight)
      return
    }
    if (Math.abs(nextHeight - measuredRef.current) < 0.5) return
    measuredRef.current = nextHeight
    animate({
      height: { to: nextHeight, duration: EXPAND_HEIGHT.duration },
      easing: easeOutCubic
    })
  })

  useEffect(() => {
    if (previousRef.current === expanded) return
    previousRef.current = expanded
    if (expanded) {
      if (measuredRef.current > 0) {
        if (!mountedRef.current) {
          mountedRef.current = true
          setMounted(true)
        }
        startOpen(measuredRef.current)
      } else {
        openingRef.current = true
        if (!mountedRef.current) {
          mountedRef.current = true
          setMounted(true)
        }
      }
      return
    }
    if (mountedRef.current) startClose()
  }, [expanded, startClose, startOpen])

  return { mounted, viewport, handleLayout }
}
