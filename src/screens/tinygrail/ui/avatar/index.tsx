/*
 * @Author: czy0729
 * @Date: 2026-12-23 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 10:00:00
 *
 * 小圣杯角色头像
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Avatar, Touchable } from '@components'
import { _, systemStore } from '@stores'
import { stl, tinygrailOSS } from '@utils'
import { CDN_OSS_MAGMA_MONO } from '@utils/cdn'
import { HOST_IMAGE } from '@constants'
import { RADIUS } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'

function GrailAvatar({
  style,
  icon,
  name,
  size = 40,
  fixedSize,
  favorite = false,
  onPress,
  onLongPress,
  accessibilityLabel
}: Props) {
  const styles = memoStyles()
  const round = systemStore.setting.tinygrailAvatarRound !== false

  let src = tinygrailOSS(icon)
  if (typeof src === 'string') src = src.replace('/r/400/pic/crt/l/', '/pic/crt/g/')
  if (
    systemStore.setting.cdn &&
    systemStore.setting.cdnOrigin === 'magma' &&
    typeof src === 'string' &&
    src.includes(HOST_IMAGE)
  ) {
    src = CDN_OSS_MAGMA_MONO(src)
  }

  const innerSize = Math.max(0, size - 2)
  const containerStyle = stl(
    styles.avatar,
    {
      width: size,
      height: size,
      borderRadius: round ? RADIUS.pill : RADIUS.sm
    },
    style
  )
  const content = !!src && (
    <Avatar
      key={src}
      src={src}
      name={name}
      size={fixedSize && innerSize < 48 ? Math.floor(innerSize / _.ratio) : innerSize}
      radius={RADIUS.sm - 1}
      round={round}
      borderWidth={favorite ? 2 : 0}
      borderColor={favorite ? '#ffc107' : 'transparent'}
      errorToHide
      skeleton={false}
      skeletonType='tinygrail'
      placeholder={false}
      fadeDuration={0}
    />
  )
  const label = accessibilityLabel ?? (name ? `${name}头像` : undefined)

  if (onPress || onLongPress) {
    return (
      <Touchable
        style={containerStyle}
        accessibilityLabel={label}
        onPress={onPress}
        onLongPress={onLongPress}
      >
        {content}
      </Touchable>
    )
  }

  return (
    <View style={containerStyle} accessibilityLabel={label}>
      {content}
    </View>
  )
}

export default observer(GrailAvatar)
