/*
 * @Author: czy0729
 * @Date: 2019-05-21 04:19:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-06-13 12:00:00
 */
import { useContext } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { ToolbarContext } from '@components/main-navigation/context'
import { ToolbarButton } from '@components/main-navigation/toolbar'
import { EVENT } from '@constants'
import { IconTabsHeader } from '../tabs-header'
import { useIconNotify } from './hooks'
import { memoStyles } from './styles'

import type { Props as IconNotifyProps } from './types'
export type { IconNotifyProps }

export const IconNotify = observer(
  ({ style, navigation, event = EVENT, children }: IconNotifyProps) => {
    const { hasNewNotify, hasNewPM, handlePress } = useIconNotify({ navigation, event })

    if (useContext(ToolbarContext)) {
      const unread = !!(hasNewNotify || hasNewPM)
      return (
        <ToolbarButton
          label={unread ? '电波提醒，有未读消息' : '电波提醒'}
          unread={unread}
          name='md-mail-outline'
          onPress={handlePress}
        >
          {children}
        </ToolbarButton>
      )
    }

    const styles = memoStyles()

    return (
      <Component id='item-notify'>
        {(hasNewNotify || hasNewPM) && <View style={styles.dot} pointerEvents='none' />}
        <IconTabsHeader style={style} name='md-mail-outline' onPress={handlePress}>
          {children}
        </IconTabsHeader>
      </Component>
    )
  }
)

export default IconNotify
