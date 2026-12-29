/*
 *
 * @Author: czy0729
 * @Date: 2022-03-15 19:46:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-19 17:34:17
 */
import { Children, Fragment, cloneElement, isValidElement } from 'react'
import { observer } from 'mobx-react'
import { Component, Flex, Touchable } from '@components'
import { useMainNavigation } from '@components/main-navigation/context'
import { Toolbar, ToolbarButton } from '@components/main-navigation/toolbar'
import { stl } from '@utils'
import { useInsets } from '@utils/hooks'
import { MENU_MAP } from '@constants'
import { Logo } from '../logo'
import { styles } from './styles'

import type { ReactNode } from 'react'
import type { TouchableProps } from '@components/touchable'
import type { Props as IconMenuProps } from '../../icon/menu/types'
import type { Props as LogoHeaderProps } from './types'
export type { LogoHeaderProps }

/** 进度页快捷项沿用原点击回调，去掉旧分组的外边距 */
function toolbarActions(slot: ReactNode): ReactNode {
  return Children.map(slot, child => {
    if (!isValidElement<TouchableProps>(child)) return child
    if (child.type === Fragment || child.type === Flex) return toolbarActions(child.props.children)
    const icon = child.props.children
    if (
      child.type !== Touchable ||
      !child.props.onPress ||
      !isValidElement<IconMenuProps>(icon) ||
      icon.props.wrap !== false
    )
      return child
    const item = MENU_MAP[icon.props.id]
    if (!item) return child
    return (
      <ToolbarButton label={item.name} onPress={child.props.onPress}>
        {cloneElement(icon, { compact: true })}
      </ToolbarButton>
    )
  })
}

/** 带 Logo 的头部 */
export const LogoHeader = observer(({ navigation, left, right, path }: LogoHeaderProps) => {
  const { headerHeight, statusBarHeight } = useInsets()
  if (useMainNavigation()) {
    return (
      <Toolbar left={toolbarActions(left)} right={toolbarActions(right)}>
        {width => <Logo navigation={navigation} path={path} toolbarWidth={width} />}
      </Toolbar>
    )
  }

  return (
    <Component id='base-logo-header'>
      <Flex
        style={stl(styles.header, {
          height: headerHeight,
          paddingTop: statusBarHeight
        })}
        justify='center'
      >
        <Flex style={styles.side}>{left}</Flex>
        <Flex style={styles.logo} justify='center'>
          <Logo navigation={navigation} path={path} />
        </Flex>
        <Flex style={styles.side} justify='end'>
          {right}
        </Flex>
      </Flex>
    </Component>
  )
})

export default LogoHeader
