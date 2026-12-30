/*
 * @Author: czy0729
 * @Date: 2022-06-17 20:09:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 */
import { Pressable, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { syncS2T } from '@utils/async'
import { FROZEN_FN } from '@constants'
import SettingText from '../setting/text'
import Preview from './preview'
import { memoStyles } from './styles'

import type { IconfontNames } from '@types'
import type { ItemSettingBlockItemProps } from './types'

const ItemSettingBlockItem = observer(
  ({
    style,
    itemStyle,
    show = true,
    active = false,
    compact,
    preview,
    icon,
    iconStyle,
    iconColor,
    title,
    information,
    filter,
    children,
    onPress = FROZEN_FN
  }: ItemSettingBlockItemProps) => {
    if (!show) return null

    const styles = memoStyles()
    const visual = preview ? <Preview preview={preview} /> : icon
    const card = stl(styles.touch, !!preview && styles.choice, active && styles.active)
    const body = (
      <Flex
        style={stl(
          compact ? styles.listBody : preview ? styles.choiceBody : styles.body,
          itemStyle
        )}
        direction='column'
        justify='center'
        align={compact ? 'start' : 'center'}
      >
        {!!visual && (
          <View style={stl(_.mb.sm, iconStyle)}>
            {typeof visual === 'string' ? (
              <Iconfont name={visual as IconfontNames} color={iconColor || _.colorSub} size={20} />
            ) : (
              visual
            )}
          </View>
        )}
        <SettingText role='option' align={compact ? 'left' : 'center'} filter={filter}>
          {title}
        </SettingText>
        {!!information && (
          <View style={_.mt.xs}>
            <SettingText role='description' align='center' filter={filter}>
              {information}
            </SettingText>
          </View>
        )}
        {children}
      </Flex>
    )

    return (
      <Flex.Item flex={compact ? 0 : 1} style={style}>
        {preview ? (
          <Pressable
            style={card}
            accessibilityRole='radio'
            accessibilityLabel={title && syncS2T(title)}
            accessibilityState={{ checked: active }}
            onPress={onPress}
          >
            {body}
          </Pressable>
        ) : (
          <Touchable animate onPress={onPress}>
            <View style={card}>{body}</View>
          </Touchable>
        )}
      </Flex.Item>
    )
  }
)

export default ItemSettingBlockItem
