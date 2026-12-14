/*
 * @Author: czy0729
 * @Date: 2025-08-17 05:29:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 16:31:22
 */
import { useCallback } from 'react'
import { Keyboard, TouchableWithoutFeedback, View } from 'react-native'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { IOS } from '@constants'

import type { PropsWithChildren } from 'react'

/** 触摸后马上收起键盘 (iOS only) */
export const KeyboardDismiss = observer(({ children }: PropsWithChildren<{}>) => {
  const handlePressIn = useCallback(() => {
    Keyboard.dismiss()
  }, [])

  if (!IOS) return children

  return (
    <Component id='base-keyboard-dismiss'>
      <TouchableWithoutFeedback onPressIn={handlePressIn}>
        <View>{children}</View>
      </TouchableWithoutFeedback>
    </Component>
  )
})

export default KeyboardDismiss
