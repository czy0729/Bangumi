/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志侧边抽屉
 */
import { useCallback, useEffect, useRef } from 'react'
import { Animated, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { observer } from 'mobx-react'
import { Flex, Portal, Text, Touchable } from '@components'
import { systemStore, tinygrailStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { USE_NATIVE_DRIVER } from '@constants'
import GrailChip from '../chip'
import { playFireworks } from '../fireworks/api'
import GrailHeaderIcon from '../header-icon'
import GrailStarForce from '../star-force'
import { ICON } from '../theme'
import List from './list'
import { DRAWER_DURATION, DRAWER_WIDTH } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function StarsLogs({ navigation, show, onToggle }: Props) {
  const x = useRef(new Animated.Value(0))
  const enabled = systemStore.setting.tinygrailFireworks !== false
  const handleToggleFireworks = useStableFn(() => {
    systemStore.setSetting('tinygrailFireworks', !enabled)
  })

  const handleHeaderRefresh = useCallback(() => {
    return tinygrailStore.fetchStarLogs(true)
  }, [])
  const handleFooterRefresh = useCallback(() => {
    return tinygrailStore.fetchStarLogs()
  }, [])

  useEffect(() => {
    if (show && !tinygrailStore.starLogs._loaded) handleHeaderRefresh()

    const animation = Animated.timing(x.current, {
      toValue: show ? 1 : 0,
      duration: DRAWER_DURATION,
      useNativeDriver: USE_NATIVE_DRIVER
    })
    animation.start()
    return () => animation.stop()
  }, [handleHeaderRefresh, show])

  const styles = memoStyles()

  return (
    <Portal>
      <View style={styles.logs} pointerEvents={show ? 'auto' : 'none'}>
        <Touchable
          style={styles.wrap}
          useRN
          accessibilityRole='button'
          accessibilityLabel='关闭星之力日志'
          onPress={onToggle}
        >
          <Animated.View
            style={[
              styles.mask,
              {
                opacity: x.current
              }
            ]}
          />
        </Touchable>
        <Animated.View
          style={[
            styles.panel,
            {
              width: DRAWER_WIDTH,
              transform: [
                {
                  translateX: x.current.interpolate({
                    inputRange: [0, 1],
                    outputRange: [DRAWER_WIDTH, 0]
                  })
                }
              ]
            }
          ]}
        >
          <SafeAreaView style={styles.safe}>
            <Flex style={styles.header} justify='between'>
              <Flex style={styles.titleRow}>
                <GrailStarForce size={ICON.sm} />
                <Text type='tinygrailPlain' size={16} lineHeight={22} bold numberOfLines={1}>
                  星之力日志
                </Text>
              </Flex>
              <GrailHeaderIcon name='md-close' onPress={onToggle} />
            </Flex>
            <Flex style={styles.controls} justify='between' wrap='wrap'>
              <GrailChip
                title={`自动烟花：${enabled ? '开' : '关'}`}
                active={enabled}
                accessibilityRole='switch'
                accessibilityState={{ checked: enabled }}
                onPress={handleToggleFireworks}
              />
              <GrailChip title='放烟花' onPress={playFireworks} />
            </Flex>
            <List
              navigation={navigation}
              onToggle={onToggle}
              onHeaderRefresh={handleHeaderRefresh}
              onFooterRefresh={handleFooterRefresh}
            />
          </SafeAreaView>
          <View style={styles.edge} pointerEvents='none' />
        </Animated.View>
      </View>
    </Portal>
  )
}

export default observer(StarsLogs)
