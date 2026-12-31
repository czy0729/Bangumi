/*
 * @Author: czy0729
 * @Date: 2023-12-27 15:25:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 */
import React, { useMemo } from 'react'
import { Animated, View } from 'react-native'
import PagerView from 'react-native-pager-view'
import Reanimated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { NestedScrollView, NestedScrollViewHeader } from '@sdcx/nested-scroll'
import { HEADER_HEIGHT, STATUS_BAR_HEIGHT, TABS_HEADER_HEIGHT } from '@styles'
import AnimatedNavbar from '../animated-navbar'
import Background from '../background'
import { useAnimatedNavbar } from '../hooks/useAnimatedNavbar'
import { useAnimateScrollView } from '../hooks/useAnimatedScrollView'
import { usePagerKeep } from '../hooks/usePagerKeep'
import { usePagerView } from '../hooks/usePagerView'
import { LazyLoadView } from '../lazy-load-view'
import ParallaxHeader from '../parallax-header'
import TabBar from '../tab-bar'
import { styles } from './styles'

import type { Props as NestedScrollParallaxHeaderProps } from './types'
export type { NestedScrollParallaxHeaderProps }

const AnimatedPagerView = Animated.createAnimatedComponent<typeof PagerView>(PagerView)
const AnimatedHeader = Reanimated.createAnimatedComponent(NestedScrollViewHeader)

export const NestedScrollParallaxHeader = observer(
  ({
    pages,
    initialPage,
    imageHeight = _.parallaxImageHeight,
    imageSource,
    blurRadius,
    lazyDistance = Infinity,
    stickyHeight = TABS_HEADER_HEIGHT,
    headerRef,
    spacing,
    tabStyle,
    tabBarLocalKey,
    HeaderComponent,
    OverflowHeaderComponent,
    TopNavbarComponent,
    TabBarLeft,
    BackgroundComponent,
    renderLabel,
    onIndexChange,
    children
  }: NestedScrollParallaxHeaderProps) => {
    const { scroll, progress, fixed, onLayout, onScroll } = useAnimateScrollView(
      stickyHeight,
      headerRef
    )
    const headerOpacity = useAnimatedNavbar(progress)
    const {
      pagerRef,
      setPage,
      page,
      position,
      offset,
      isIdle,
      scrollRange,
      onPageScroll,
      onPageSelected,
      onPageScrollStateChanged
    } = usePagerView({
      initialPage,
      onIndexChange
    })

    const keepRange = usePagerKeep({ page, isIdle, scrollRange, distance: lazyDistance })

    const elNavbar = useMemo(
      () => (
        <AnimatedNavbar
          statusBarHeight={STATUS_BAR_HEIGHT}
          headerHeight={HEADER_HEIGHT}
          headerOpacity={headerOpacity}
          OverflowHeaderComponent={OverflowHeaderComponent}
          TopNavbarComponent={TopNavbarComponent}
        />
      ),
      [OverflowHeaderComponent, TopNavbarComponent, headerOpacity]
    )

    const elParallaxHeader = useMemo(
      () => (
        <ParallaxHeader
          imageHeight={imageHeight}
          imageSource={imageSource}
          blurRadius={blurRadius}
          headerOpacity={headerOpacity}
        >
          {HeaderComponent}
        </ParallaxHeader>
      ),
      [HeaderComponent, blurRadius, headerOpacity, imageHeight, imageSource]
    )

    const elTabBar = useMemo(
      () => (
        <TabBar
          tabs={pages}
          position={position}
          offset={offset}
          page={page}
          isIdle={isIdle}
          spacing={spacing}
          tabStyle={tabStyle}
          tabBarLocalKey={tabBarLocalKey}
          TabBarLeft={TabBarLeft}
          renderLabel={renderLabel}
          onTabPress={setPage}
        />
      ),
      [
        TabBarLeft,
        isIdle,
        offset,
        page,
        pages,
        position,
        renderLabel,
        setPage,
        spacing,
        tabBarLocalKey,
        tabStyle
      ]
    )

    const elAnimatedPagerView = useMemo(
      () => (
        <AnimatedPagerView
          ref={pagerRef}
          style={styles.pager}
          initialPage={page}
          overdrag
          overScrollMode='always'
          onPageScroll={onPageScroll}
          onPageSelected={onPageSelected}
          onPageScrollStateChanged={onPageScrollStateChanged}
        >
          {React.Children.map(children, (child, index) => (
            // PagerView 的子节点数量必须恒定, 未激活的页用占位 View 保号
            <LazyLoadView
              current={page}
              index={index}
              range={keepRange}
              placeholder={<View style={styles.fill} />}
            >
              {child}
            </LazyLoadView>
          ))}
        </AnimatedPagerView>
      ),
      [children, keepRange, onPageScroll, onPageScrollStateChanged, onPageSelected, page, pagerRef]
    )

    const elBackground = useMemo(
      () =>
        BackgroundComponent ? (
          <Background height={imageHeight} scroll={scroll}>
            {typeof BackgroundComponent === 'function'
              ? BackgroundComponent(fixed)
              : BackgroundComponent}
          </Background>
        ) : null,
      [BackgroundComponent, imageHeight, fixed, scroll]
    )

    return (
      <View style={styles.fill}>
        {elBackground}
        {elNavbar}
        <NestedScrollView bounces>
          <AnimatedHeader stickyHeight={stickyHeight} onLayout={onLayout} onScroll={onScroll}>
            {elParallaxHeader}
            {elTabBar}
          </AnimatedHeader>
          {elAnimatedPagerView}
        </NestedScrollView>
      </View>
    )
  }
)

export default NestedScrollParallaxHeader
