/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 03:48:00
 *
 * 圣殿持有人
 */
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { useNavigation } from '@utils/hooks'
import TinygrailAvatar from '@tinygrail/_/avatar'
import { memoStyles } from '../styles'

import type { HeroMetaProps } from '../types'

function HeroMeta({ hero, centered }: HeroMetaProps) {
  const navigation = useNavigation()
  const styles = memoStyles()
  const player = hero.Player
  const name = player?.Nickname || '未知玩家'
  return (
    <Flex style={centered ? styles.centeredMeta : styles.meta}>
      <TinygrailAvatar
        navigation={navigation}
        src={player?.Avatar || ''}
        size={20}
        userId={player?.Id}
        name={name}
      />
      <Text
        style={styles.secondary}
        size={11}
        lineHeight={16}
        numberOfLines={1}
        align={centered ? 'center' : 'left'}
      >
        {name}
      </Text>
    </Flex>
  )
}

export default observer(HeroMeta)
