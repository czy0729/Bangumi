/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 05:30:00
 *
 * 成员名册项: 资产重组董事会与 ICO 参与者共用
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import TinygrailAvatar from '@tinygrail/_/avatar'
import GrailBar from '../bar'
import Rank from '../rank'
import { COLOR_SECTION } from '../theme'
import { MEMBER_AVATAR_SIZE, MEMBER_AVATAR_SIZE_LARGE } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function GrailMemberItem({
  navigation,
  avatar,
  userId,
  name,
  last,
  event,
  rank,
  value,
  valueTone = 'plain',
  secondary,
  ratio,
  note
}: Props) {
  const styles = memoStyles()
  const showTrack = !note && !!ratio && ratio > 0
  const avatarSize =
    value != null || !!secondary || !!note || showTrack
      ? MEMBER_AVATAR_SIZE_LARGE
      : MEMBER_AVATAR_SIZE
  const toneStyle =
    valueTone === 'gold' ? styles.gold : valueTone === 'secondary' ? styles.secondary : undefined
  return (
    <View style={styles.member}>
      <TinygrailAvatar
        navigation={navigation}
        src={avatar}
        size={avatarSize}
        userId={userId}
        name={name}
        last={last}
        event={event}
      />
      <View style={styles.detail}>
        <View style={styles.name}>
          <Text type='tinygrailPlain' size={13} bold shrink numberOfLines={1}>
            {name}
          </Text>
          {rank != null && <Rank value={rank} />}
        </View>
        {value != null && (
          <View style={styles.values}>
            <Text
              style={stl(styles.number, toneStyle)}
              type='tinygrailPlain'
              size={12}
              shrink
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {value}
            </Text>
            {!!secondary && (
              <Text style={stl(styles.number, styles.secondary)} size={11} numberOfLines={1}>
                {secondary}
              </Text>
            )}
          </View>
        )}
        {!!note && (
          <Text style={styles.secondary} size={11} numberOfLines={1}>
            {note}
          </Text>
        )}
        {showTrack && (
          <View style={styles.track}>
            <GrailBar percent={Math.min(100, ratio ?? 0)} color={_.select(...COLOR_SECTION.jade)} />
          </View>
        )}
      </View>
    </View>
  )
}

export { MEMBER_GRID } from './styles'
export default observer(GrailMemberItem)
