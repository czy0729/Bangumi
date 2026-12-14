/*
 * @Author: czy0729
 * @Date: 2022-06-25 02:49:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-21 02:44:51
 */
import { useState } from 'react'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { observer } from 'mobx-react'
import { Flex, Link, Text } from '@components'
import { _, userStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { IOS, WEB } from '@constants'
import i18n from '@constants/i18n'
import { IconTouchable } from '../../icon/touchable'
import { BlurView } from '../blur-view'
import { memoStyles } from './styles'

/** 重新登录轻提示 */
export const LoginNotice = observer(() => {
  const { bottom } = useSafeAreaInsets()
  const [show, setShow] = useState(true)

  const handleClose = useStableFn(() => setShow(false))

  // 若主站 502 优先级会比此显示要高
  if (userStore.websiteError || !userStore.outdate || !show) return null

  const styles = memoStyles()

  const isBlur = IOS || WEB
  const Component = isBlur ? BlurView : View
  const passProps = !isBlur
    ? {
        style: {
          backgroundColor: _.colorMainLight
        }
      }
    : undefined

  return (
    <View
      style={[
        styles.loginNotice,
        {
          bottom: _.tabBarHeight + _.ios(0, bottom)
        }
      ]}
    >
      <Component {...passProps}>
        <Flex style={styles.body}>
          <Flex.Item>
            <Link style={styles.touch} path='LoginV2'>
              <Text type='sub' size={12} bold>
                登录状态已过期，点击{i18n.login()}，或尝试下拉刷新授权
              </Text>
            </Link>
          </Flex.Item>
          <IconTouchable style={_.ml.sm} name='md-close' size={18} onPress={handleClose} />
        </Flex>
      </Component>
    </View>
  )
})

export default LoginNotice
