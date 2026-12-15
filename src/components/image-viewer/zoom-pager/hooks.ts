/*
 * @Author: czy0729
 * @Date: 2026-08-19 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 20:25:33
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { I18nManager, Image } from 'react-native'
import {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import { _ } from '@stores'
import { isAnimationDisabled, scheduleOnUI, timing } from '@utils'
import { useStableFn } from '@utils/hooks'
import { createImageSizeList, getFlipDirection, getPositionX, updateImageSize } from './utils'
import { FADE_DURATION, FLIP_THRESHOLD, PAGE_ANIMATE_TIME, RESET_DURATION } from './ds'
import { createPagerStyles } from './styles'

import type { LayoutChangeEvent } from 'react-native'
import type { ImageSize, UseZoomPagerOptions, UseZoomPagerResult } from './types'
import type { ClickEvent } from './zoom-image/types'

/** 图片缩放翻页核心状态机: 布局 / 图片尺寸加载 / 淡入 / 横滑翻页 / 长按菜单 */
export const useZoomPager = ({
  imageUrls = [],
  index = 0,
  flipThreshold = FLIP_THRESHOLD,
  pageAnimateTime = PAGE_ANIMATE_TIME,
  backgroundColor = 'transparent',
  enablePreload = false,
  saveToLocalByLongPress = true,
  onCancel,
  onSwipeDown,
  onChange,
  onLongPress,
  onClick,
  onDoubleClick
}: UseZoomPagerOptions): UseZoomPagerResult => {
  const isRTL = I18nManager.isRTL

  const [viewport, setViewport] = useState({ width: _.window.width, height: _.window.height })
  const [currentShowIndex, setCurrentShowIndex] = useState(index)
  const [imageSizes, setImageSizes] = useState<ImageSize[]>([])
  const [isShowMenu, setIsShowMenu] = useState(false)

  const fadeOpacity = useSharedValue(0)
  const positionX = useSharedValue(0)

  /** 系统关闭动画: 内容直接可见 */
  const disabled = isAnimationDisabled()

  // 已加载图片的 index, 防止重复请求
  const loadedIndexRef = useRef(new Set<number>())

  // 列表内容指纹: 同内容的新数组不触发重置 (父级内联数组很常见)
  const imageUrlsKey = useMemo(
    () =>
      imageUrls
        .map(item => `${item?.url || ''}#${item?.width || 0}x${item?.height || 0}`)
        .join('|'),
    [imageUrls]
  )

  // 已处理的列表指纹
  const processedImageUrlsRef = useRef('')

  /** 最新列表引用, 供稳定回调与 effect 读取 */
  const imageUrlsRef = useRef(imageUrls)
  imageUrlsRef.current = imageUrls

  // 当前基准位置与实时位移 (content 坐标, 供手势回调读取)
  const standardPositionXRef = useRef(0)
  const positionXNumberRef = useRef(0)

  const loadImage = useStableFn((pageIndex: number) => {
    const image = imageUrlsRef.current[pageIndex]
    if (!image) return
    if (loadedIndexRef.current.has(pageIndex)) return
    loadedIndexRef.current.add(pageIndex)

    const saveImageSize = (patch: Partial<ImageSize>) => {
      setImageSizes(prev => updateImageSize(prev, pageIndex, patch))
    }

    if (image.width && image.height) {
      if (enablePreload && image.url && !image.url.startsWith('file:')) {
        try {
          Image.prefetch(image.url)
        } catch {}
      }
      saveImageSize({ width: image.width, height: image.height, status: 'success' })
      return
    }

    const successCallback = (width: number, height: number) => {
      saveImageSize({ width, height, status: 'success' })
    }

    const failCallback = () => {
      try {
        const data = Image.resolveAssetSource(image.props?.source)
        saveImageSize({ width: data.width, height: data.height, status: 'success' })
      } catch {
        saveImageSize({ status: 'fail' })
      }
    }

    if (typeof Image.getSizeWithHeaders === 'function') {
      try {
        Image.getSizeWithHeaders(image.url, image.headers, successCallback, failCallback)
      } catch {}
    } else {
      try {
        Image.getSize(image.url, successCallback, failCallback)
      } catch {}
    }
  })

  useEffect(() => {
    const imageUrls = imageUrlsRef.current
    if (imageUrls.length === 0) {
      // 隐藏或空列表时整体重置
      fadeOpacity.value = 0
      positionX.value = 0
      standardPositionXRef.current = 0
      positionXNumberRef.current = 0
      loadedIndexRef.current.clear()
      processedImageUrlsRef.current = imageUrlsKey
      setImageSizes([])
      setIsShowMenu(false)
      return
    }

    if (processedImageUrlsRef.current !== imageUrlsKey) {
      // 换了新列表, 重建尺寸列表并重置加载记录
      processedImageUrlsRef.current = imageUrlsKey
      loadedIndexRef.current.clear()
      setImageSizes(createImageSizeList(imageUrls))
    }

    const currentIndex = index || 0
    setCurrentShowIndex(currentIndex)
    loadImage(currentIndex)

    // 淡入显示
    cancelAnimation(fadeOpacity)
    fadeOpacity.value = timing(1, { duration: FADE_DURATION })

    // 布局完成后跳到当前页
    if (viewport.width > 0) {
      const px = getPositionX(currentIndex, viewport.width, isRTL)
      positionX.value = px
      standardPositionXRef.current = px
      positionXNumberRef.current = px
    }
  }, [imageUrlsKey, index, viewport.width, fadeOpacity, positionX, loadImage, isRTL])

  const pagerStyles = useMemo(
    () => createPagerStyles(viewport.width, viewport.height, backgroundColor),
    [viewport.width, viewport.height, backgroundColor]
  )

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: disabled ? 1 : fadeOpacity.value
  }))

  const moveStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: positionX.value }]
  }))

  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    // 只对比宽度, 规避安卓不断触发 onLayout 的 bug
    if (width !== viewport.width) setViewport({ width, height })
  })

  const resetPosition = useCallback(() => {
    positionXNumberRef.current = standardPositionXRef.current
    cancelAnimation(positionX)
    positionX.value = withTiming(standardPositionXRef.current, { duration: RESET_DURATION })
  }, [positionX])

  const goBack = useStableFn(() => {
    if (currentShowIndex === 0) {
      resetPosition()
      return
    }

    positionXNumberRef.current = isRTL
      ? standardPositionXRef.current - viewport.width
      : standardPositionXRef.current + viewport.width
    standardPositionXRef.current = positionXNumberRef.current
    cancelAnimation(positionX)
    positionX.value = withTiming(positionXNumberRef.current, { duration: pageAnimateTime })

    const nextIndex = currentShowIndex - 1
    setCurrentShowIndex(nextIndex)
    onChange?.(nextIndex)
  })

  const goNext = useStableFn(() => {
    if (currentShowIndex === imageUrls.length - 1) {
      resetPosition()
      return
    }

    positionXNumberRef.current = isRTL
      ? standardPositionXRef.current + viewport.width
      : standardPositionXRef.current - viewport.width
    standardPositionXRef.current = positionXNumberRef.current
    cancelAnimation(positionX)
    positionX.value = withTiming(positionXNumberRef.current, { duration: pageAnimateTime })

    const nextIndex = currentShowIndex + 1
    setCurrentShowIndex(nextIndex)
    onChange?.(nextIndex)
  })

  const handleHorizontalOuterRangeOffset = useStableFn((offsetX: number = 0) => {
    positionXNumberRef.current = standardPositionXRef.current + offsetX
    // 翻页动画由 UI 线程驱动, 需在同一线程取消并写入跟随值, 否则 JS 写入会被动画帧覆盖 (切页后立即滑动失效/抖动)
    scheduleOnUI((x: number) => {
      'worklet'
      cancelAnimation(positionX)
      positionX.value = x
    }, positionXNumberRef.current)

    const offsetXRTL = !isRTL ? offsetX : -offsetX
    if (offsetXRTL < 0) {
      if (currentShowIndex > 0 || imageUrls.length - 1 > 0) {
        loadImage(currentShowIndex + 1)
      }
    } else if (offsetXRTL > 0) {
      if (currentShowIndex > 0) {
        loadImage(currentShowIndex - 1)
      }
    }
  })

  const handleResponderRelease = useStableFn((vx: number = 0, scale: number = 1) => {
    const direction = getFlipDirection({
      positionXNumber: positionXNumberRef.current,
      standardPositionX: standardPositionXRef.current,
      // 缩放状态下禁用甩动翻页, 只允许顶到边缘的位移翻页, 避免放大后误切
      vx: scale > 1 ? 0 : vx,
      isRTL,
      flipThreshold
    })

    if (direction === 'back') {
      goBack()
      if (currentShowIndex > 0) loadImage(currentShowIndex - 1)
    } else if (direction === 'next') {
      goNext()
      if (currentShowIndex > 0 || imageUrls.length - 1 > 0) loadImage(currentShowIndex + 1)
    } else {
      resetPosition()
    }
  })

  const handleCancel = useStableFn(() => {
    onCancel?.()
  })

  const handleSwipeDown = useStableFn(() => {
    onSwipeDown?.()
    handleCancel()
  })

  const handleLongPress = useStableFn((e?: ClickEvent) => {
    const image = e?.imageIndex != null ? imageUrls[e.imageIndex] : undefined
    if (saveToLocalByLongPress) setIsShowMenu(true)
    onLongPress?.(image)
  })

  const handleClick = useStableFn(() => {
    onClick?.(handleCancel, currentShowIndex)
  })

  const handleDoubleClick = useStableFn(() => {
    onDoubleClick?.(handleCancel)
  })

  const handleLeaveMenu = useCallback(() => setIsShowMenu(false), [])
  const handleSaveToLocal = useCallback(() => setIsShowMenu(false), [])

  return {
    viewport,
    currentShowIndex,
    imageSizes,
    isShowMenu,
    pagerStyles,
    fadeStyle,
    moveStyle,
    handleLayout,
    goBack,
    goNext,
    handleHorizontalOuterRangeOffset,
    handleResponderRelease,
    handleLongPress,
    handleClick,
    handleDoubleClick,
    handleSwipeDown,
    handleLeaveMenu,
    handleSaveToLocal
  }
}
