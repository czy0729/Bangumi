/*
 * @Author: czy0729
 * @Date: 2026-11-13 13:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-13 13:00:00
 *
 * 抽屉背景
 */
import { StyleSheet, View } from 'react-native'
import { observer } from 'mobx-react'
import { BlurView } from '@_'
import { _, systemStore } from '@stores'
import { WEB } from '@constants'
import { memoStyles } from './styles'

function Background() {
  if (WEB) return null

  const styles = memoStyles()

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents='none'>
      <BlurView
        style={StyleSheet.absoluteFill}
        fallbackStyle={styles.fallback}
        intensity={_.select(100, 72)}
        enabled={systemStore.blurModal}
      >
        <View style={[StyleSheet.absoluteFill, styles.tint]} />
      </BlurView>
    </View>
  )
}

export default observer(Background)
