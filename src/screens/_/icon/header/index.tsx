/*
 * @Author: czy0729
 * @Date: 2019-05-24 04:34:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-19 21:49:29
 */
import { observer } from 'mobx-react'
import { Component, Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { styles } from './styles'

import type { Props as IconHeaderProps } from './types'
export type { IconHeaderProps }

export const IconHeader = observer(
  ({
    style,
    size = 20,
    name,
    color = _.colorTitle,
    shadow,
    onPress,
    children
  }: IconHeaderProps) => {
    return (
      <Component id='icon-header'>
        <Touchable style={stl(styles.icon, style)} onPress={onPress}>
          <Iconfont size={size} name={name} color={color} shadow={shadow} />
          {children}
        </Touchable>
      </Component>
    )
  }
)

export default IconHeader
