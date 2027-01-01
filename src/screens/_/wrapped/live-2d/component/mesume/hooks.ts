/**
 * @Author: czy0729
 * @Date: 2027-01-01
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 * 发现页 Live2D 拖拽位置
 */
import { useContext, useEffect, useMemo } from 'react'
import { useWindowDimensions } from 'react-native'
import { Gesture } from 'react-native-gesture-handler'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { TabTopContext } from '@components/main-navigation/context'
import { getStorage, setStorage } from '@utils'
import { useInsets } from '@utils/hooks'
import { scheduleOnRN } from '@utils/worklets'
import { MODEL_CONFIG, STAGE_HEIGHT, STAGE_WIDTH } from '../../ds'

const KEY = 'discovery|live2d|position'
const DEFAULT = { x: 1, y: 1 }

function savePosition(position: typeof DEFAULT, mirrored: boolean) {
  void setStorage(KEY, { ...position, mirrored })
}

export function useDrag(size: number, model: keyof typeof MODEL_CONFIG, enabled: boolean) {
  const { width: windowWidth } = useWindowDimensions()
  const { top, left, right } = useInsets()
  const tabTop = useContext(TabTopContext)
  const availableWidth = Math.max(0, windowWidth - left - right)
  const availableHeight = tabTop === null ? 0 : Math.max(0, tabTop - top - 1)
  const scale = Math.min(size, availableWidth / STAGE_WIDTH, availableHeight / STAGE_HEIGHT)
  const width = Math.floor(STAGE_WIDTH * scale)
  const { stageHeight, scaleAdjust } = MODEL_CONFIG[model]
  const height = Math.min(
    Math.floor(STAGE_HEIGHT * scale),
    Math.ceil(stageHeight * Math.max(0, scale + scaleAdjust))
  )
  const dx = availableWidth - width
  const dy = availableHeight - height
  const position = useSharedValue(DEFAULT)
  const start = useSharedValue(DEFAULT)
  const moved = useSharedValue(false)
  const mirrored = useSharedValue(false)
  const scaleX = useSharedValue(1)

  useEffect(() => {
    if (!enabled || moved.value) return
    let cancelled = false
    getStorage<typeof DEFAULT & { mirrored?: boolean }>(KEY).then(value => {
      if (cancelled || moved.value || !value) return
      const { x, y } = value
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
        position.value = { x, y }
        const flip = value.mirrored ?? x < 0.5
        mirrored.value = flip
        scaleX.value = flip ? -1 : 1
      }
    })
    return () => {
      cancelled = true
    }
  }, [enabled, moved, position, mirrored, scaleX])

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(8)
        .onStart(() => {
          'worklet'
          moved.value = true
          start.value = position.value
        })
        .onUpdate(event => {
          'worklet'
          position.value = {
            x: dx ? Math.min(1, Math.max(0, start.value.x + event.translationX / dx)) : start.value.x,
            y: dy ? Math.min(1, Math.max(0, start.value.y + event.translationY / dy)) : start.value.y
          }
        })
        .onEnd(() => {
          'worklet'
          const center = position.value.x * dx + width / 2
          const flip = mirrored.value ? center < availableWidth * 0.6 : center <= availableWidth * 0.4
          if (flip !== mirrored.value) {
            mirrored.value = flip
            scaleX.value = withTiming(flip ? -1 : 1, { duration: 200 })
          }
          scheduleOnRN(savePosition, position.value, flip)
        }),
    [availableWidth, dx, dy, mirrored, moved, position, scaleX, start, width]
  )

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: left + position.value.x * dx },
      { translateY: top + position.value.y * dy }
    ]
  }))

  const mirrorStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: scaleX.value }] }))

  return { gesture, style, mirrorStyle, width, height, scale }
}
