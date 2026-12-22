/*
 * @Author: czy0729
 * @Date: 2021-03-03 22:48:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 20:30:00
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Avatar } from '@components'
import { systemStore, tinygrailStore } from '@stores'
import { tinygrailOSS } from '@utils'
import { stripCharacterPrefix, toCharacterId } from '@utils/app/tinygrail'
import { CDN_OSS_MAGMA_MONO } from '@utils/cdn'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import { HOST_IMAGE } from '@constants'

import type { Props } from './types'

function Icon({ style, id, monoId, name, icon, size, hideFavoriteBorder, radius, event }: Props) {
  const navigation = useNavigation()

  const favor = !hideFavoriteBorder && tinygrailStore.collected(id)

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

  const handlePress = useCallback(() => {
    navigation.push('Mono', {
      monoId: `character/${toCharacterId(monoId || id)}`,
      _name: name
    })

    if (event) {
      t(event.id, {
        to: 'Mono',
        monoId: stripCharacterPrefix(monoId || id),
        ...event.data
      })
    }
  }, [event, id, monoId, name, navigation])

  return (
    <View style={style}>
      <Avatar
        key={src}
        src={src}
        name={name}
        size={size}
        radius={radius}
        borderWidth={favor ? 2 : 0}
        borderColor={favor ? '#ffc107' : 'transparent'}
        skeletonType='tinygrail'
        onPress={handlePress}
      />
    </View>
  )
}

export default observer(Icon)
