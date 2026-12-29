/*
 * @Author: czy0729
 * @Date: 2021-12-25 03:23:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:10:00
 *
 * 动作面板
 */
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { WEB } from '@constants'
import { OVERDRAG } from './ds'
import { Component } from '../component'
import { Flex, flexStyle } from '../flex'
import { Iconfont } from '../iconfont'
import { Mask } from '../mask'
import { Portal } from '../portal'
import { Text } from '../text'
import { Touchable } from '../touchable'
import BtnClose from './btn-close'
import { useActionSheet } from './hooks'
import Scroll from './scroll'
import { memoStyles } from './styles'

export { ActionSheetStatic } from './api'

import type { Props as ActionSheetProps } from './types'
export type { ActionSheetProps }
export type { ActionSheetConfig, ActionSheetConfigOptions } from './api'

/** 动作面板 */
export const ActionSheet = observer(
  ({
    forwardRef,
    contentContainerStyle,
    show = false,
    height = 480,
    autoHeight = false,
    title = '',
    titleLeft,
    scrollEnabled = true,
    usePortal = true,
    backgroundColor,
    closeColors,
    onTitlePress,
    onClose,
    onScroll,
    children
  }: ActionSheetProps) => {
    const fitContent = !WEB && scrollEnabled && autoHeight
    const {
      showValue,
      closing,
      calcHeight,
      motion,
      contentStyle,
      maskStyle,
      handleClose,
      handleLayout
    } = useActionSheet({ show, height, autoHeight: fitContent, backgroundColor, onClose })

    if (!showValue) return null

    let elTitle =
      typeof title === 'string'
        ? !!title && (
            <Text size={12} bold type='sub' align='center'>
              {title}
            </Text>
          )
        : title

    if (titleLeft) {
      elTitle = (
        <Flex justify='center'>
          {titleLeft}
          {elTitle}
        </Flex>
      )
    }

    const elContent = (
      <View
        style={
          WEB ? { minHeight: height - _.bottom } : scrollEnabled ? undefined : _.container.flex
        }
      >
        {!!elTitle && (
          // 整行可点: 原来只有 Text 绑定了 onTitlePress, 右侧箭头与 ReactNode 标题点不到
          <Touchable
            style={stl(flexStyle({ justify: 'center' }), _.mb.sm)}
            disabled={!onTitlePress}
            onPress={onTitlePress}
          >
            {elTitle}
            {!!onTitlePress && <Iconfont name='md-navigate-next' size={18} />}
          </Touchable>
        )}
        {children}
      </View>
    )

    const styles = memoStyles()

    const elBody = (
      <Component
        id='component-action-sheet'
        style={styles.actionSheet}
        /* 收起中整层放行触摸: 卸载若被页面 freeze 推迟, 透明遮罩不会残留拦截 */
        pointerEvents={closing ? 'none' : 'auto'}
      >
        <Mask style={maskStyle} onPress={handleClose} />

        <Animated.View
          style={stl(
            styles.content,
            fitContent
              ? { maxHeight: calcHeight + OVERDRAG }
              : { height: calcHeight + (WEB ? 0 : OVERDRAG) },
            contentStyle
          )}
          onLayout={fitContent ? handleLayout : undefined}
        >
          <Scroll
            forwardRef={forwardRef}
            contentContainerStyle={contentContainerStyle}
            height={calcHeight}
            autoHeight={fitContent}
            motion={motion}
            scrollEnabled={scrollEnabled}
            onScroll={onScroll}
          >
            {elContent}
          </Scroll>

          <BtnClose closeColors={closeColors} onClose={handleClose} />
        </Animated.View>
      </Component>
    )

    return usePortal ? <Portal>{elBody}</Portal> : elBody
  }
)

export default ActionSheet
