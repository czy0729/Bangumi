/*
 * @Author: czy0729
 * @Date: 2026-11-21 03:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 22:17:28
 */
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Animated, Keyboard } from 'react-native'
import ViewPager from 'react-native-pager-view'
import { useAnimatedValue } from '../../use-animated-value'
import { styles } from './styles'

import type { ReactElement, ReactNode } from 'react'
import type { PageScrollStateChangedNativeEvent } from 'react-native-pager-view'
import type { EventEmitterProps, Listener, NavigationState, PagerProps, Route } from '../../types'

const AnimatedViewPager = Animated.createAnimatedComponent(ViewPager)

export type Props<T extends Route> = PagerProps & {
  onIndexChange: (index: number) => void
  navigationState: NavigationState<T>
  children: (
    props: EventEmitterProps & {
      // Animated value which represents the state of current index
      // It can include fractional digits as it represents the intermediate value
      position: Animated.AnimatedInterpolation<number>
      // Function to actually render the content of the pager
      // The parent component takes care of rendering
      render: (children: ReactNode) => ReactNode
      // Callback to call when switching the tab
      // The tab switch animation is performed even if the index in state is unchanged
      jumpTo: (key: string) => void
    }
  ) => ReactElement
}

export default function PagerViewAdapter<T extends Route>({
  keyboardDismissMode = 'auto',
  swipeEnabled = true,
  navigationState,
  onIndexChange,
  onSwipeStart,
  onSwipeEnd,
  onSwipeSettle,
  children,
  style,
  animationEnabled,
  ...rest
}: Props<T>) {
  const { index } = navigationState

  const listenersRef = useRef<Listener[]>([])

  const pagerRef = useRef<ViewPager | undefined>(undefined)
  const indexRef = useRef<number>(index)
  const navigationStateRef = useRef(navigationState)

  const position = useAnimatedValue(index)
  const offset = useAnimatedValue(0)

  useEffect(() => {
    navigationStateRef.current = navigationState
  })

  const jumpTo = useCallback(
    (key: string) => {
      const index = navigationStateRef.current.routes.findIndex(
        (route: { key: string }) => route.key === key
      )

      if (animationEnabled) {
        pagerRef.current?.setPage(index)
      } else {
        pagerRef.current?.setPageWithoutAnimation(index)
        position.setValue(index)
      }
    },
    [animationEnabled, position]
  )

  useEffect(() => {
    if (keyboardDismissMode === 'auto') {
      Keyboard.dismiss()
    }

    if (indexRef.current !== index) {
      if (animationEnabled) {
        pagerRef.current?.setPage(index)
      } else {
        pagerRef.current?.setPageWithoutAnimation(index)
        position.setValue(index)
      }
    }
  }, [keyboardDismissMode, index, animationEnabled, position])

  const onPageScrollStateChanged = (state: PageScrollStateChangedNativeEvent) => {
    const { pageScrollState } = state.nativeEvent

    switch (pageScrollState) {
      case 'settling':
        onSwipeSettle?.()
        return
      case 'idle':
        onSwipeEnd?.()
        return
      case 'dragging': {
        const subscription = offset.addListener(({ value }) => {
          const next = index + (value > 0 ? Math.ceil(value) : Math.floor(value))

          if (next !== index) {
            listenersRef.current.forEach(listener => listener(next))
          }

          offset.removeListener(subscription)
        })

        onSwipeStart?.()
        return
      }
    }
  }

  const addEnterListener = useCallback((listener: Listener) => {
    listenersRef.current.push(listener)

    return () => {
      const index = listenersRef.current.indexOf(listener)

      if (index > -1) {
        listenersRef.current.splice(index, 1)
      }
    }
  }, [])

  const memoizedPosition = useMemo(() => Animated.add(position, offset), [offset, position])

  const onPageScroll = useMemo(
    () =>
      Animated.event(
        [
          {
            nativeEvent: {
              position: position,
              offset: offset
            }
          }
        ],
        { useNativeDriver: true }
      ),
    [offset, position]
  )

  return children({
    position: memoizedPosition,
    addEnterListener,
    jumpTo,
    render: children => (
      <AnimatedViewPager
        {...rest}
        ref={pagerRef}
        style={[styles.container, style]}
        initialPage={index}
        keyboardDismissMode={keyboardDismissMode === 'auto' ? 'on-drag' : keyboardDismissMode}
        onPageScroll={onPageScroll}
        onPageSelected={e => {
          const index = e.nativeEvent.position
          indexRef.current = index
          onIndexChange(index)
        }}
        onPageScrollStateChanged={onPageScrollStateChanged}
        scrollEnabled={swipeEnabled}
      >
        {children}
      </AnimatedViewPager>
    )
  })
}
