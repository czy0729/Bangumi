/*
 * @Author: czy0729
 * @Date: 2019-11-23 22:22:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 角色头像与圣殿封面
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { stl } from '@utils'
import { GrailAvatar, RADIUS, TempleCover } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { PortraitProps } from '@tinygrail/ui/tree-map/types'
import type { Ctx } from '../types'

function Portrait({ avatarSize: size, avatar, name, id }: PortraitProps) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const src = $.scope === 'temple' ? avatar : avatar || tinygrailStore.characters(id).icon
  return (
    <View style={[styles.portrait, { height: size }]}>
      {!src ? (
        <View style={stl(styles.fallback, { width: size, height: size })}>
          <Text style={styles.initial} size={Math.floor(size / 2)} bold>
            {Array.from(name)[0]}
          </Text>
        </View>
      ) : $.scope === 'temple' ? (
        <TempleCover
          cover={src}
          width={Math.floor(size * 0.75)}
          height={size}
          size={120}
          radius={RADIUS.xs}
          imageViewer={false}
        />
      ) : (
        <GrailAvatar icon={src} name={name} size={size} fixedSize />
      )}
    </View>
  )
}

export default observer(Portrait)
