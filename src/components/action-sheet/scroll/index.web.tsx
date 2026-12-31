/*
 * @Author: czy0729
 * @Date: 2024-11-04 17:47:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-26 18:49:29
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { BTN_HEIGHT } from '../ds'
import { ScrollView } from '../../scroll-view'
import { memoStyles } from './styles'

import type { ScrollProps } from '../types'

function Scroll({
  contentContainerStyle,
  height,
  natural,
  scrollEnabled = true,
  children
}: Pick<
  ScrollProps,
  'contentContainerStyle' | 'height' | 'scrollEnabled' | 'children' | 'natural'
>) {
  const styles = memoStyles()
  const naturalStyle = {
    maxHeight: Math.max(0, height - BTN_HEIGHT - _.xs)
  }

  if (scrollEnabled) {
    return (
      <ScrollView
        style={stl(
          styles.scroll,
          natural && styles.natural,
          natural && naturalStyle,
          !natural && styles.fill
        )}
        contentContainerStyle={stl(_.container.bottom, contentContainerStyle)}
      >
        {children}
      </ScrollView>
    )
  }

  return (
    <View
      style={stl(
        styles.view,
        natural && styles.natural,
        natural && naturalStyle,
        !natural && styles.fill,
        contentContainerStyle
      )}
    >
      {children}
    </View>
  )
}

export default observer(Scroll)
