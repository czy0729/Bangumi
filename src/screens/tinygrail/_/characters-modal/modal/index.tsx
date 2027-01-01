/*
 * @Author: czy0729
 * @Date: 2025-05-03 15:58:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 02:50:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ModalView } from '@components/modal-view'
import { SafeAreaView } from '@components/safe-area-view'
import { useSafeAreaInsets } from '@utils/thirdParty/safe-area'
import { FROZEN_FN } from '@constants'
import { GrailNavigation } from '@tinygrail/ui'
import { MODAL_SECTIONS, SHELL_MAX_WIDTH } from '../ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function Modal({
  visible,
  title,
  tab,
  tabAction,
  footer,
  onTabChange,
  onAnimationEnd,
  onClose = FROZEN_FN,
  children
}: Props) {
  const styles = memoStyles()
  const { bottom } = useSafeAreaInsets()

  return (
    <ModalView
      visible={!!visible}
      animationType='slide-up'
      onAnimationEnd={onAnimationEnd}
      focus={false}
      maskClosable={false}
      wrapStyle={styles.wrap}
      style={styles.modal}
      onClose={onClose}
    >
      <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
        <GrailNavigation
          sections={MODAL_SECTIONS}
          firstTitle={title || '使用道具'}
          current={tab}
          maxWidth={SHELL_MAX_WIDTH}
          close
          onBack={onClose}
          onSelect={onTabChange}
        >
          {!!tabAction && <View style={styles.tabAction}>{tabAction}</View>}
        </GrailNavigation>
        <View style={styles.body}>{children}</View>
        {!!footer && <View style={[styles.footer, { paddingBottom: bottom }]}>{footer}</View>}
      </SafeAreaView>
    </ModalView>
  )
}

export default observer(Modal)
