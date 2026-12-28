/*
 * @Author: czy0729
 * @Date: 2022-03-01 11:45:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-02 05:52:07
 *
 * 开发模式开关与调试入口
 */
import { NativeModules } from 'react-native'
import { observer } from 'mobx-react'
import { Switch, Text, Touchable } from '@components'
import { IconTouchable, ItemSetting } from '@_'
import { _, systemStore, userStore } from '@stores'
import { useNavigation, useStableFn } from '@utils/hooks'
import { errorHandler } from '@utils/hooks/app-startup/useErrorHandlerAndroid.android'

/** 原生重启模块 (仅 Android 有) */
const Restart = NativeModules.RestartModule as { testNativeCrash?: () => void } | undefined

function Base() {
  const navigation = useNavigation()

  const { dev, devEvent } = systemStore.state
  const handleDev = useStableFn((next: boolean) => {
    if (next !== systemStore.state.dev) systemStore.toggleDev()
  })
  const handleTrack = useStableFn((next: boolean) => {
    if (next !== systemStore.state.devEvent.enabled) systemStore.toggleDevEvent('enabled')
  })

  return (
    <>
      <ItemSetting
        switchRow
        hd='Dev Mode'
        ft={
          <Switch testID='dev' accessibilityLabel='Dev Mode' checked={dev} onChange={handleDev} />
        }
        withoutFeedback
      />
      {userStore.isDeveloper && (
        <ItemSetting
          style={_.mt._sm}
          switchRow
          hd='Track Points'
          ft={
            <Switch
              testID='devEvent.enabled'
              accessibilityLabel='Track Points'
              checked={devEvent.enabled}
              onChange={handleTrack}
            />
          }
          withoutFeedback
        />
      )}
      {userStore.isDeveloper && (
        <ItemSetting
          style={_.mt._sm}
          hd='Playground'
          ft={
            <IconTouchable
              name='md-navigate-next'
              onPress={() => {
                navigation.push('Playground')
              }}
            />
          }
          withoutFeedback
        />
      )}
      {userStore.isDeveloper && (
        <ItemSetting
          style={_.mt._sm}
          hd='错误上报分析'
          ft={
            <IconTouchable
              name='md-navigate-next'
              onPress={() => {
                navigation.push('Log')
              }}
            />
          }
          withoutFeedback
        />
      )}
      <ItemSetting
        style={_.mt._sm}
        hd='JS Exception Test'
        ft={
          <Touchable
            onPress={() => {
              errorHandler(new Error('JS Exception Test'), true)
            }}
          >
            <Text>一键猫叫</Text>
          </Touchable>
        }
        withoutFeedback
      />
      {!!Restart?.testNativeCrash && (
        <ItemSetting
          style={_.mt._sm}
          hd='Native Crash Test'
          ft={
            <Touchable
              onPress={() => {
                Restart.testNativeCrash?.()
              }}
            >
              <Text>一键猫叫（原生）</Text>
            </Touchable>
          }
          withoutFeedback
        />
      )}
    </>
  )
}

export default observer(Base)
