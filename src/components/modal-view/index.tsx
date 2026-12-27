/*
 * @Author: czy0729
 * @Date: 2026-08-11 10:00:00
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-08-12 10:00:00
 */
import { memo } from 'react'
import { TouchableWithoutFeedback, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Portal } from '@components/portal'
import { useModalAnimation } from './hooks'
import { styles } from './styles'

import type { FadeMotion, Props as ModalViewProps } from './types'
export type { ModalViewProps }

/** 退场保留最后一次可见的标题、按钮与正文。 */
const FadeSurface = memo(
  ({
    children,
    renderSurface,
    motion
  }: Pick<ModalViewProps, 'children' | 'renderSurface' | 'visible'> & { motion: FadeMotion }) =>
    renderSurface ? renderSurface(children, motion) : children,
  (_, next) => !next.visible
)

/**
 * 模态框动画核心, 支持 slide-up / slide-down / fade 三种进出场动画
 */
export const ModalView = observer(
  ({
    animationType = 'slide-up',
    animateAppear,
    focus = false,
    maskClosable = true,
    contentPointerEvents,
    maskStyle,
    renderSurface,
    onAnimationEnd,
    onClose,
    style,
    visible = false,
    wrapStyle,
    children
  }: ModalViewProps) => {
    const {
      rendered,
      cardKey,
      disabled,
      maskAnimatedStyle,
      contentAnimatedStyle,
      handleLayout,
      motion,
      focusStaticStyle
    } = useModalAnimation({
      animationType,
      renderSurface,
      animateAppear,
      focus,
      onAnimationEnd,
      visible
    })

    // 系统关闭动画: 遮罩与主框体按终态静态渲染, 不依赖动画完成; 不可见时不挂载
    if (disabled) {
      if (!visible) return null

      return (
        <Portal>
          <View style={[styles.wrap, wrapStyle]}>
            <TouchableWithoutFeedback onPress={maskClosable ? onClose : undefined}>
              <View style={[styles.absolute, styles.mask, maskStyle]} />
            </TouchableWithoutFeedback>
            <View style={[focusStaticStyle, style]} pointerEvents={contentPointerEvents}>
              {renderSurface ? renderSurface(children) : children}
            </View>
          </View>
        </Portal>
      )
    }

    if (!rendered) return null

    return (
      <Portal>
        <View
          style={[styles.wrap, wrapStyle]}
          pointerEvents={animationType === 'fade' && !visible ? 'none' : 'auto'}
        >
          <TouchableWithoutFeedback onPress={maskClosable ? onClose : undefined}>
            <Animated.View style={[styles.absolute, maskAnimatedStyle]}>
              <View style={[styles.absolute, styles.mask, maskStyle]} />
            </Animated.View>
          </TouchableWithoutFeedback>
          <Animated.View
            key={cardKey}
            style={[contentAnimatedStyle, style]}
            pointerEvents={contentPointerEvents}
            onLayout={handleLayout}
          >
            {animationType === 'fade' ? (
              <FadeSurface visible={visible} renderSurface={renderSurface} motion={motion}>
                {children}
              </FadeSurface>
            ) : (
              children
            )}
          </Animated.View>
        </View>
      </Portal>
    )
  }
)

export default ModalView
