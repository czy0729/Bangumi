/*
 * @Author: czy0729
 * @Date: 2022-03-14 17:59:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-23 06:56:33
 */
import { observer } from 'mobx-react'
import { Button, Component, Flex, Iconfont, Text, Touchable } from '@components'
import { _ } from '@stores'
import { open } from '@utils'
import { useNavigation, useStableFn } from '@utils/hooks'
import { URL_ZHINAN, WEB } from '@constants'
import i18n from '@constants/i18n'
import { IconTouchable } from '../../icon/touchable'
import { StatusBarPlaceholder } from '../status-bar-placeholder'
import { memoStyles } from './styles'

/** 未登录 */
export const Auth = observer(() => {
  const navigation = useNavigation()

  const styles = memoStyles()

  const handleZhinan = useStableFn(() => open(URL_ZHINAN))
  const handleMode = useStableFn(() => {
    setTimeout(() => {
      _.toggleMode()
    }, 40)
  })
  const handleSearch = useStableFn(() => navigation.push('Search'))
  const handleSetting = useStableFn(() => navigation.push('Setting'))
  const handleLogin = useStableFn(() => navigation.push(WEB ? 'LoginToken' : 'LoginV2'))

  return (
    <Component id='base-auth' style={_.container.plain}>
      <StatusBarPlaceholder />

      <Flex style={styles.toolbar}>
        <Touchable style={styles.zhinan} onPress={handleZhinan}>
          <Flex>
            <Iconfont name='md-chrome-reader-mode' color={_.colorDesc} size={20} />
            <Text style={_.ml.sm} size={13} lineHeight={14}>
              指南
            </Text>
          </Flex>
        </Touchable>
        {!WEB && (
          <IconTouchable
            style={_.mr.xs}
            name={_.isDark ? 'moon' : 'sunny'}
            color={_.colorDesc}
            size={18}
            onPress={handleMode}
          />
        )}
        <Flex.Item />
        <IconTouchable
          style={_.mr.xs}
          name='md-search'
          color={_.colorDesc}
          size={22}
          onPress={handleSearch}
        />
        <IconTouchable
          style={styles.setting}
          name='setting'
          color={_.colorDesc}
          size={18}
          onPress={handleSetting}
        />
      </Flex>

      <Flex style={styles.go} direction='column' justify='center'>
        <Button
          style={styles.btn}
          shadow
          onPress={handleLogin}
        >
          {i18n.login()}后管理进度
        </Button>
      </Flex>
    </Component>
  )
})

export default Auth
