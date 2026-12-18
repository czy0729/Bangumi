/*
 * @Author: czy0729
 * @Date: 2026-08-09 06:05:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-01 04:32:51
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated'
import { scheduleOnRN } from '@utils'
import {
  HOLD_ITEM_SCALE_DOWN_DURATION,
  HOLD_ITEM_SCALE_DOWN_VALUE,
  MENU_ANIMATION_DURATION,
  SPRING_CONFIGURATION
} from '../ds'
import { useHoldMenu } from '../context'
import { hapticFeedback } from '../utils'

import type { ViewProps } from 'react-native'
import type { TransformArrayItem } from 'react-native-reanimated'
import type { ViewInstance } from '@types'
import type { ItemAnimationProps } from './types'

/**
 * HoldItem 动画控制器: 按下缩放、item/clone 瞬时切换、位移弹簧、测量与展开
 * 仅读写 shared value, 不参与渲染, 消费端只取返回值
 * 所有 worklet 用 useCallback 保持稳定引用, 使手势 useMemo 的依赖长期稳定
 */
export const useItemAnimation = ({
  items,
  open,
  activateOn,
  hapticStyle,
  closeOnTap,
  bottom,
  menuAnchorPosition,
  actionParams,
  disableMove
}: ItemAnimationProps) => {
  const { active, position, activate, close } = useHoldMenu()

  // 本 item 是否展开过菜单, 仅展开的 item 显示 Portal clone
  const isActive = useSharedValue(false)
  // 门户镜像是否已挂载, 供 worklet 判断是否隐藏原内容
  const portalMounted = useSharedValue(false)
  // 是否已触发过展开, 用于避免首帧透明度动画造成闪动
  const wasActivated = useSharedValue(false)
  const isAnimating = useSharedValue(false)

  /** Portal clone 只在展开期间挂载, 关闭动画结束后卸载, 避免每个列表项常驻门户 */
  const [portalVisible, setPortalVisible] = useState(false)
  const portalVisibleRef = useRef(false)
  const portalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const itemRectX = useSharedValue(0)
  const itemRectY = useSharedValue(0)
  const itemRectWidth = useSharedValue(0)
  const itemRectHeight = useSharedValue(0)
  const itemScale = useSharedValue(1)
  const containerRef = useRef<ViewInstance>(null)

  // 各菜单项是否可选 (title 项不可选), 供长按拖动的命中测试
  const selectable = useMemo(() => items.map(item => !item.isTitle), [items])

  // 拖动抬手选中: 执行对应菜单项回调后关闭菜单 (JS 线程, 由手势 worklet 调度)
  const selectItem = useCallback(
    (index: number, pageX: number, pageY: number) => {
      const item = items[index]
      if (!item || item.isTitle) return
      item.onPress?.({ pageX, pageY }, ...(actionParams?.[item.text] || []))
      close()
    },
    [items, actionParams, close]
  )

  // 手势开始时提交菜单内容并计算位置, 使展开动画首帧即包含完整菜单项
  const prepare = useCallback(() => {
    if (!items.length) return

    const openMenu = (x: number, y: number, width: number, height: number) => {
      open({
        items,
        anchorX: x,
        anchorY: y,
        anchorWidth: width,
        anchorHeight: height,
        closeOnTap,
        bottom,
        menuAnchorPosition,
        actionParams,
        disableMove
      })
    }

    // 每次手势都重新测量, 位置必然新鲜; item 在滚动列表中可能已位移
    const node = containerRef.current
    if (!node) return

    node.measureInWindow((x, y, width, height) => {
      itemRectX.value = x
      itemRectY.value = y
      itemRectWidth.value = width
      itemRectHeight.value = height
      openMenu(x, y, width, height)
    })
  }, [
    items,
    open,
    closeOnTap,
    bottom,
    menuAnchorPosition,
    actionParams,
    disableMove,
    containerRef,
    itemRectX,
    itemRectY,
    itemRectWidth,
    itemRectHeight
  ])

  const scaleBack = useCallback(() => {
    'worklet'
    itemScale.value = withTiming(1, { duration: MENU_ANIMATION_DURATION / 2 })
  }, [itemScale])

  // 展开动画: 触发反馈后激活共享菜单, 与 clone 同步位移
  const activateMenu = useCallback(() => {
    if (hapticStyle !== 'None') hapticFeedback(hapticStyle || 'Medium')
    activate()
  }, [hapticStyle, activate])

  // 菜单是否存在内容, 用布尔避免把带回调函数的 items 数组捕获进 worklet
  const hasItems = items.length > 0

  const onCompletion = useCallback(
    (finished?: boolean) => {
      'worklet'
      isAnimating.value = false
      if (!finished || !hasItems) return

      isActive.value = true
      scaleBack()
      scheduleOnRN(activateMenu)
    },
    [isAnimating, hasItems, isActive, scaleBack, activateMenu]
  )

  const scaleTap = useCallback(() => {
    'worklet'
    isAnimating.value = true
    // 与原版一致: 先缩小, 序列结束后(240ms)回弹并展开菜单
    itemScale.value = withSequence(
      withTiming(HOLD_ITEM_SCALE_DOWN_VALUE, {
        duration: HOLD_ITEM_SCALE_DOWN_DURATION
      }),
      withTiming(1, { duration: MENU_ANIMATION_DURATION / 2 }, onCompletion)
    )
  }, [isAnimating, itemScale, onCompletion])

  const scaleHold = useCallback(() => {
    'worklet'
    isAnimating.value = true
    // 与原版一致: 缩小结束后(180ms)立即展开菜单
    itemScale.value = withTiming(
      HOLD_ITEM_SCALE_DOWN_VALUE,
      { duration: HOLD_ITEM_SCALE_DOWN_DURATION },
      onCompletion
    )
  }, [isAnimating, itemScale, onCompletion])

  const onStart = useCallback(() => {
    'worklet'
    if (active.value === 1 || isAnimating.value) return
    wasActivated.value = true
    // 缩放动画期间在 JS 线程提交菜单内容与位置, 展开时可直接使用
    scheduleOnRN(prepare)

    if (activateOn === 'tap' || activateOn === 'double-tap') {
      scaleTap()
    } else {
      scaleHold()
    }
  }, [active, isAnimating, wasActivated, prepare, activateOn, scaleTap, scaleHold])

  // 全局菜单关闭时复位本 item 的展开状态
  useAnimatedReaction(
    () => active.value,
    value => {
      if (value === 0) {
        isActive.value = false
      }
    }
  )

  const showPortal = useCallback(() => {
    if (portalTimerRef.current) {
      clearTimeout(portalTimerRef.current)
      portalTimerRef.current = null
    }
    if (portalVisibleRef.current) return

    portalVisibleRef.current = true
    setPortalVisible(true)
  }, [])

  const hidePortal = useCallback(() => {
    if (!portalVisibleRef.current || portalTimerRef.current) return

    // 等关闭淡出动画结束再卸载 Portal clone
    portalTimerRef.current = setTimeout(() => {
      portalTimerRef.current = null
      portalVisibleRef.current = false
      setPortalVisible(false)
    }, MENU_ANIMATION_DURATION + 50)
  }, [])

  // 展开时挂载, 关闭动画结束后卸载
  useAnimatedReaction(
    () => isActive.value,
    value => {
      if (value) scheduleOnRN(showPortal)
      else scheduleOnRN(hidePortal)
    }
  )

  useEffect(() => {
    return () => {
      if (portalTimerRef.current) {
        clearTimeout(portalTimerRef.current)
        portalTimerRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    portalMounted.value = portalVisible
  }, [portalMounted, portalVisible])

  // 卸载时若菜单仍由本 item 展开 (切页 / 列表回收), 主动收起, 避免菜单与遮罩残留
  useEffect(() => {
    return () => {
      if (isActive.value) close()
    }
  }, [isActive, close])

  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      // 打开时等门户镜像真正挂载后再隐藏原内容, 避免镜像渲染较慢时出现空帧闪动
      opacity: wasActivated.value
        ? isActive.value
          ? portalMounted.value
            ? 0
            : 1
          : withDelay(MENU_ANIMATION_DURATION, withTiming(1, { duration: 0 }))
        : 1,
      transform: [{ scale: itemScale.value }]
    }
  })

  const animatedPortalStyle = useAnimatedStyle(() => {
    const transform = [
      // 与菜单同步位移, 菜单放不下时整体向合适方向挤开
      // 位置须在 active=1 后才读取, 避免展开瞬间使用上一菜单的旧 tY
      {
        translateY:
          isActive.value && active.value === 1
            ? withSpring(position.value?.tY ?? 0, SPRING_CONFIGURATION)
            : withTiming(0, { duration: MENU_ANIMATION_DURATION })
      },
      { scale: itemScale.value }
    ] as TransformArrayItem[]

    return {
      zIndex: 10,
      position: 'absolute',
      top: itemRectY.value,
      left: itemRectX.value,
      width: itemRectWidth.value,
      height: itemRectHeight.value,
      opacity: wasActivated.value
        ? isActive.value
          ? withTiming(1, { duration: 0 })
          : withDelay(MENU_ANIMATION_DURATION, withTiming(0, { duration: 0 }))
        : 0,
      transform
    }
  })

  const animatedPortalProps = useAnimatedProps<ViewProps>(() => ({
    pointerEvents: isActive.value ? 'auto' : 'none'
  }))

  return {
    containerRef,
    onStart,
    isActive,
    isAnimating,
    portalVisible,
    scaleBack,
    selectable,
    selectItem,
    animatedContainerStyle,
    animatedPortalStyle,
    animatedPortalProps
  }
}
