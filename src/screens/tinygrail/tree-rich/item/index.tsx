/*
 * @Author: czy0729
 * @Date: 2019-11-27 21:50:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 首富树图头像
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Avatar } from '@components'
import { _, systemStore } from '@stores'
import { tinygrailOSS } from '@utils'
import { API_AVATAR, IMG_AVATAR_DEFAULT } from '@constants'
import { RADIUS, ROW_AVATAR_SIZE } from '@tinygrail/ui'
import { styles } from './styles'

import type { PortraitProps } from '@tinygrail/ui/tree-map/types'

function Portrait({ avatarSize, avatar, name, id }: PortraitProps) {
  const fallback = systemStore.setting.workerApiProxy ? IMG_AVATAR_DEFAULT : API_AVATAR(id)
  const src = tinygrailOSS(avatar) || fallback
  // Avatar 对小于 48 的尺寸会再次应用平板缩放。
  const size = avatarSize < ROW_AVATAR_SIZE ? Math.floor(avatarSize / _.ratio) : avatarSize
  return (
    <View style={[styles.portrait, { height: avatarSize }]}>
      <Avatar
        key={String(src)}
        src={src}
        fallbackSrc={typeof fallback === 'string' && src !== fallback ? fallback : undefined}
        userId={id}
        name={name}
        size={size}
        round={systemStore.setting.tinygrailAvatarRound !== false}
        radius={RADIUS.sm}
        skeleton={false}
        skeletonType='tinygrail'
        fadeDuration={0}
      />
    </View>
  )
}

export default observer(Portrait)
