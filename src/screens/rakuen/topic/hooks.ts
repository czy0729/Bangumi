/*
 * @Author: czy0729
 * @Date: 2023-12-21 15:06:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-30 00:00:00
 */
import { useCallback, useRef } from 'react'
import { layoutHeightMap } from '@_/item/post/utils'
import { rakuenStore, uiStore, useInitStore } from '@stores'
import { feedback, info } from '@utils'
import { logger } from '@utils/dev'
import { scrollToTop } from '@utils/dom'
import { t } from '@utils/fetch'
import { usePageLifecycle } from '@utils/hooks'
import { WEB } from '@constants'
import { HEADER_HEIGHT } from '@styles'
import store from './store'
import { PRE_OFFSET } from './ds'

import type { Id, NavigationProps } from '@types'
import type {
  Ctx,
  HandleDirect,
  HandleFixedTextareaRef,
  HandleFloorPress,
  HandleJumpTo,
  HandleScrollTo,
  HandleScrollToIndexFailed,
  HandleScrollToTop,
  HandleScrollViewRef,
  HandleShowFixedTextarea
} from './types'

/** ListView / PaginationList 已装载的 data 长度, 依赖组件内部 data.list 结构 */
function getLoadedLength(ref: HandleScrollViewRef['current']): number | undefined {
  const data = (ref as unknown as { props?: { data?: { list?: unknown[] } } } | null)?.props?.data
  return Array.isArray(data?.list) ? data.list.length : undefined
}

/**
 * 读取 VirtualizedList 的 ListHeaderComponent 高度
 * - 普通 FlatList: ref._listRef
 * - AnimatedFlatList: ref._wrapperListRef._listRef
 * - 直接拿到 VirtualizedList: ref 自身
 * 三层都取不到时返回 0
 */
function getHeaderLength(ref: unknown): number {
  const list = ref as
    | {
        _headerLength?: number
        _listRef?: { _headerLength?: number }
        _wrapperListRef?: { _listRef?: { _headerLength?: number } }
      }
    | null
    | undefined

  return (
    list?._listRef?._headerLength ??
    list?._wrapperListRef?._listRef?._headerLength ??
    list?._headerLength ??
    0
  )
}

export function useTopicPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { id, $ } = context

  /** 长列表引用 */
  const scrollViewRef: HandleScrollViewRef = useRef(null)

  /** 底部回复框引用 */
  const fixedTextareaRef: HandleFixedTextareaRef = useRef(null)

  /** 尝试滚动失败次数 */
  const scrollFailCount = useRef(0)

  /** 滚动到指定楼层 */
  const handleScrollTo = useCallback<HandleScrollTo>(
    (index = 0, showInfo = true, animated = false, viewOffset = 0) => {
      try {
        const { list } = $.comments
        const item = list[index]
        if (showInfo) info(item?.floor, 0.8)

        if (WEB) {
          if (index === -1) {
            scrollToTop()
            return
          }

          const offsetTop = window.document.querySelector(
            `item-post[data-key="${item.id}"]`
          )?.offsetTop
          if (offsetTop) scrollToTop(offsetTop - HEADER_HEIGHT)
          return
        }

        scrollViewRef.current?.scrollToIndex({
          animated,
          index,
          viewOffset
        })
      } catch (error) {
        logger.error('topic/hooks', 'handleScrollTo', error)
      }
    },
    // $.comments 在调用时才读取, 不放依赖, 避免 comments 变化重建回调
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  /** 滚动到指定楼层 (重复尝试) */
  const handleScrollToRetry = useCallback(
    (index = 0, animated = true, offset = 0) => {
      try {
        // 每次手动跳转重置重试预算
        scrollFailCount.current = 0

        t('帖子.楼层跳转', {
          topicId: $.topicId,
          index
        })

        const { sliderAnimated } = rakuenStore.setting
        if (index === -1) {
          if (animated) info('#1', 0.8)

          if (WEB) {
            scrollToTop()
          } else {
            scrollViewRef.current?.scrollToOffset({
              animated: sliderAnimated ? true : animated,
              offset: 0 - HEADER_HEIGHT
            })
          }

          feedback(true)
          $.updateDirection(-1, '')
          return
        }

        const { list } = $.comments
        const item = list[index]
        if (animated) info(item?.floor, 0.8)

        if (WEB) {
          const offsetTop = window.document.querySelector(
            `item-post[data-key="${item.id}"]`
          )?.offsetTop
          if (offsetTop) scrollToTop(offsetTop - HEADER_HEIGHT)
        } else {
          scrollViewRef.current?.scrollToIndex({
            animated: sliderAnimated ? true : animated,
            index,
            viewOffset: 0 + HEADER_HEIGHT + offset
          })
        }

        feedback(true)
      } catch (error) {
        logger.error('topic/hooks', 'handleScrollToRetry', error)

        // 使用了分页 PaginationList 的情况下, 只能先去到最底层
        try {
          const str = String(error)
          const maximum = str.match(/but maximum is (\d+)/)?.[1]
          if (maximum) {
            if (animated) info(`#${maximum}`, 0.5)
            scrollViewRef.current?.scrollToIndex({
              animated,
              index: Number(maximum),
              viewOffset: 0 + HEADER_HEIGHT
            })
          }
        } catch {}
      }
    },
    [$]
  )

  /** 滚动失败后尝试使用保守的方法再次滚动 */
  const handleScrollToIndexFailed = useCallback<HandleScrollToIndexFailed>(
    ({ averageItemLength, highestMeasuredFrameIndex, index }) => {
      try {
        // 目标项还没测量: 先按平均高度 + 头部高度估算落点, 让目标附近先渲染出来
        const estimate = averageItemLength || 90
        if (index > 0 && estimate > 0) {
          // VirtualizedList 内部记录了 ListHeaderComponent 的实际高度, 估算时不能漏掉
          const list = scrollViewRef.current as unknown as { getInnerRef?: () => unknown } | null
          const headerLength = getHeaderLength(list?.getInnerRef?.())

          scrollViewRef.current?.scrollToOffset({
            animated: false,
            offset: headerLength + index * estimate
          })
        } else {
          handleScrollTo(highestMeasuredFrameIndex)
        }

        setTimeout(() => {
          if (scrollFailCount.current >= 12) return
          scrollFailCount.current += 1
          handleScrollTo(index)
        }, 120)
      } catch (error) {
        logger.error('topic/hooks', 'handleScrollToIndexFailed', error)
      }
    },
    [handleScrollTo]
  )

  /** 提醒页面进入跳转到指定提醒楼层 */
  const handleJumpTo = useCallback<HandleJumpTo>(
    postId => {
      logger.info('topic/hooks', 'handleJumpTo', postId)

      const value = postId || $.postId
      if (!value) return

      const { list, _loaded } = $.comments
      if (_loaded) {
        try {
          let scrollIndex: number
          list.forEach((item, index: number) => {
            if (scrollIndex) return

            if (item.id === value) {
              scrollIndex = index
              logger.info('topic/hooks', 'scrollIndex', scrollIndex)
            } else if (item.sub) {
              item.sub.forEach((i: { id: Id }) => {
                if (i.id === value) {
                  // 父楼层强制展开
                  $.onExpand(item.id)

                  scrollIndex = index
                  logger.info('topic/hooks', 'scrollIndex sub', scrollIndex)
                }
              })
            }
          })

          if (scrollIndex !== undefined) handleScrollTo(scrollIndex)
        } catch (error) {
          logger.error('topic/hooks', 'handleJumpTo', error)
        }
      }
    },
    [$, handleScrollTo]
  )

  /** 楼层进度条点击 */
  const handleFloorPress = useCallback<HandleFloorPress>(
    (index = 0) => {
      try {
        const { list } = $.comments
        const loadedLength = getLoadedLength(scrollViewRef.current)
        if (
          typeof loadedLength === 'number' &&
          typeof list.length === 'number' &&
          index >= loadedLength &&
          loadedLength < list.length
        ) {
          const { sliderAnimated } = rakuenStore.setting
          t('帖子.楼层跳转', {
            topicId: $.topicId,
            index
          })
          info(list[index]?.floor, 0.8)
          scrollViewRef.current?.scrollToEnd({
            animated: sliderAnimated
          })
          feedback(true)
          return
        }

        handleScrollToRetry(index)

        const directIndex = $.directItems.findIndex(item => item.floor === `#${index + 1}`)
        if (directIndex && directIndex !== -1) {
          $.updateDirection(directIndex)
        }
      } catch (error) {
        logger.error('topic/hooks', 'handleFloorPress', error)
      }
    },
    [$, handleScrollToRetry]
  )

  /** 导演模式, 按楼层回复顺序前进或者退后 */
  const handleDirect = useCallback<HandleDirect>(
    (isNext = true, step = 1) => {
      try {
        const { length } = $.directItems
        if (!$.directItems.length) return

        const { directIndex } = $.state
        const nextDirectIndex = Math.min(
          length - 1,
          Math.max(0, directIndex + (isNext ? 1 : -1) * step)
        )
        if (
          (directIndex === 0 && nextDirectIndex === 0) ||
          (directIndex === -1 && nextDirectIndex === 0 && !isNext)
        ) {
          handleScrollToRetry(-1, false)
          return
        }

        const item = $.directItems[nextDirectIndex]
        if (!item) return

        const { index, floor } = item
        let offset = PRE_OFFSET
        if (index.length === 1) {
          handleScrollToRetry(index[0], false, offset)
          if (step > 1) info(floor, 0.8)
        } else {
          // 假如子楼层折叠中, 需要先展开
          const { subExpand } = rakuenStore.setting
          const needExpand = index[1] > Number(subExpand) - 1
          if (needExpand) $.onExpand(item.pid)

          setTimeout(() => {
            // 计算整个子楼层到此处的高度
            const { pid, sibling } = item
            offset += PRE_OFFSET
            offset -= layoutHeightMap.get(pid) || 0
            sibling.forEach(id => {
              offset -= layoutHeightMap.get(id) || 0
            })

            handleScrollToRetry(index[0], false, offset)
            if (step > 1) info(floor, 0.8)
          }, 40)
        }
        $.updateDirection(nextDirectIndex, floor)
      } catch (error) {
        logger.error('topic/hooks', 'handleDirect', error)
      }
    },
    [$, handleScrollToRetry]
  )

  /** 滚动到顶 */
  const handleScrollToTop = useCallback<HandleScrollToTop>(() => {
    feedback()
    scrollViewRef.current?.scrollToOffset({
      animated: true,
      offset: 0 - HEADER_HEIGHT
    })
  }, [])

  /** 显示底部输入框 */
  const handleShowFixedTextarea = useCallback<HandleShowFixedTextarea>(() => {
    try {
      fixedTextareaRef.current?.onFocus()
    } catch (error) {
      logger.error('topic/hooks', 'handleShowFixedTextarea', error)
    }
  }, [])

  usePageLifecycle(
    {
      async onEnterComplete() {
        await $.init()

        if ($.postId) handleJumpTo()
      },
      onBlur() {
        uiStore.closePopableSubject()
        uiStore.closeLikesGrid()
      },
      onLeave() {
        uiStore.closePopableSubject()
        uiStore.closeLikesGrid()
      },
      onLeaveComplete() {
        $.unmount()
      }
    },
    id
  )

  return {
    ...context,
    scrollViewRef,
    fixedTextareaRef,
    handleDirect,
    handleFloorPress,
    handleScrollToIndexFailed,
    handleScrollTo,
    handleScrollToTop,
    handleShowFixedTextarea
  }
}
