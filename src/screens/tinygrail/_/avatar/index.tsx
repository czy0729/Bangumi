/*
 * @Author: czy0729
 * @Date: 2025-05-14 15:16:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-05-15 06:56:40
 */
import { useCallback, useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Avatar as AvatarComp, UserStatus } from '@components'
import { _, systemStore, tinygrailStore } from '@stores'
import { getTimestamp, tinygrailOSS } from '@utils'
import { COLOR_USER_STATUS } from '@tinygrail/ui'
import { PARAMS } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function Avatar({ navigation, src, size, userId, name, last, shadow, event }: Props) {
  const handleLongPress = useCallback(() => {
    tinygrailStore.alertUserAssets(userId, name, last)
  }, [last, name, userId])

  const styles = memoStyles()
  const mini = size < 40
  const round = systemStore.setting.tinygrailAvatarRound !== false
  const lastTS = last ? getTimestamp(last.replace('T', ' ')) : 0
  const isDark = _.isDark
  const colors = useMemo(() => {
    const select = (pair: readonly [string, string]) => (isDark ? pair[1] : pair[0])
    return {
      success: select(COLOR_USER_STATUS.success),
      warning: select(COLOR_USER_STATUS.warning),
      disabled: select(COLOR_USER_STATUS.disabled),
      ring: select(COLOR_USER_STATUS.mask)
    }
  }, [isDark])

  const el = (
    <AvatarComp
      navigation={navigation}
      src={tinygrailOSS(src as string)}
      size={size}
      userId={userId}
      name={name}
      round={round}
      skeletonType='tinygrail'
      event={event}
      params={PARAMS}
      onLongPress={handleLongPress}
    />
  )

  const content = shadow ? <View style={styles.shadow}>{el}</View> : el
  if (!lastTS) return content

  return (
    <UserStatus last={lastTS} mini={mini} colors={colors}>
      {content}
    </UserStatus>
  )
}

export default observer(Avatar)
