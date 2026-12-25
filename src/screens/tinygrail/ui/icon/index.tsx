/*
 * @Author: czy0729
 * @Date: 2021-03-03 22:48:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 10:00:00
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { tinygrailStore } from '@stores'
import { stripCharacterPrefix, toCharacterId } from '@utils/app/tinygrail'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import GrailAvatar from '../avatar'

import type { Props } from './types'

function Icon({
  style,
  id,
  monoId,
  name,
  icon,
  size,
  hideFavoriteBorder,
  event,
  onPress
}: Props) {
  const navigation = useNavigation()
  const favorite = !hideFavoriteBorder && tinygrailStore.collected(id) > 0

  const handlePress = useCallback(() => {
    if (onPress) {
      onPress()
      return
    }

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
  }, [event, id, monoId, name, navigation, onPress])

  return (
    <GrailAvatar
      style={style}
      icon={icon}
      name={name}
      size={size}
      favorite={favorite}
      onPress={handlePress}
    />
  )
}

export default observer(Icon)
