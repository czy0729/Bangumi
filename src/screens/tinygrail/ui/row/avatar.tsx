/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 列表行头像槽位: 收藏书签、勾选记号
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { tinygrailStore } from '@stores'
import Check from '../check'
import Icon from '../icon'
import { STAR_PATH } from '../mark'
import { ROW_AVATAR_SIZE } from '../theme'
import { FAVORITE } from './ds'
import { memoStyles } from './styles'

import type { Id } from '@types'
import type { RowAvatarProps } from './types'

function RowAvatar(item: RowAvatarProps) {
  const styles = memoStyles()
  const { id, monoId, icon, name, event, selected, editing, type, onAvatarPress } = item
  const isTrade = type === 'bid' || type === 'asks' || type === 'auction'
  const charaId: Id = monoId || id
  const favorite: boolean = !!tinygrailStore.collected(isTrade ? charaId : id)
  return (
    <View style={styles.artwork}>
      <Icon
        id={isTrade ? charaId : id}
        monoId={charaId}
        icon={icon || ''}
        name={name || ''}
        event={event}
        size={ROW_AVATAR_SIZE}
        onPress={onAvatarPress}
        hideFavoriteBorder
      />
      {!!favorite && (
        <Svg
          style={styles.bookmark}
          width={FAVORITE.width}
          height={FAVORITE.height}
          pointerEvents='none'
          accessibilityLabel='已收藏'
        >
          <Path d='M0 0H14V18L7 14 0 18Z' fill={FAVORITE.base} />
          <Path d='M0 0H14L0 8Z' fill={FAVORITE.light} />
          <Path d={STAR_PATH} transform={FAVORITE.transform} fill={FAVORITE.ink} />
        </Svg>
      )}
      {!!editing && <Check selected={selected} style={styles.check} />}
    </View>
  )
}

export default observer(RowAvatar)
