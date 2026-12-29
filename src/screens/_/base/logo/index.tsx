/*
 * @Author: czy0729
 * @Date: 2019-04-05 21:12:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-11 23:25:16
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component, flexStyle, Iconfont, Touchable } from '@components'
import { ToolbarLogo } from '@components/main-navigation/toolbar'
import { _, systemStore } from '@stores'
import { info, stl } from '@utils'
import { t } from '@utils/fetch'
import useStableFn from '@utils/hooks/useStableFn'
import { API_MK_STATUS_HOST, WEB } from '@constants'
import BreathingLight from '../breathing-light'
import { styles } from './styles'

import type { Props as LogoProps } from './types'
export type { LogoProps }

/** 切换主题中 */
let pendding = false

/** BGM Logo */
export const Logo = observer(
  ({ navigation, forceUpdate, path = 'Setting', toolbarWidth }: LogoProps) => {
    const handlePress = useCallback(() => {
      if (WEB) {
        if (navigation) navigation.push('Discovery')
        return
      }

      if (pendding || !systemStore.setting.logoToggleTheme) return

      pendding = true
      t('其他.切换主题', {
        isDark: !_.isDark
      })

      info('主题切换中', 1.2)

      setTimeout(() => {
        _.toggleMode()

        if (typeof forceUpdate === 'function') {
          // 安卓端需要主动触发重渲染才能改变颜色
          setTimeout(() => {
            forceUpdate()
          }, 0)
        }

        setTimeout(() => {
          pendding = false
        }, 2000)
      }, 40)
    }, [forceUpdate, navigation])

    const handleLongPress = useCallback(() => {
      if (navigation) navigation.push(path)
    }, [navigation, path])

    const handleStatusPress = useStableFn(() => {
      navigation.push('WebBrowser', {
        url: API_MK_STATUS_HOST,
        title: API_MK_STATUS_HOST.split('//')[1]
      })
    })

    if (toolbarWidth) {
      return (
        <ToolbarLogo
          width={toolbarWidth}
          status={systemStore.notifyServerStatus && <BreathingLight running={false} />}
          onPress={handlePress}
          onLongPress={handleLongPress}
          onStatusPress={handleStatusPress}
        />
      )
    }

    return (
      <Component id='base-logo'>
        <View style={styles.logo}>
          <Touchable
            style={stl(flexStyle({ justify: 'center' }), styles.logo)}
            onPress={handlePress}
            onLongPress={handleLongPress}
          >
            <Iconfont
              style={styles.icon}
              size={22}
              name='bgm'
              color={_.select(_.colorTitle, _.colorDesc)}
            />
          </Touchable>

          {systemStore.notifyServerStatus && (
            <Touchable style={styles.breathLight} onPress={handleStatusPress}>
              <BreathingLight running={systemStore.setting.serverStatusBreathing} />
            </Touchable>
          )}
        </View>
      </Component>
    )
  }
)

export default Logo
