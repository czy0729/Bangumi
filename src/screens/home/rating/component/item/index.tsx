/*
 * @Author: czy0729
 * @Date: 2020-07-28 11:59:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-28 09:00:00
 *
 * 评分条目: 用户头像 + 名称/年龄 + 星级与短评
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, UserStatus } from '@components'
import { Avatar, Comments, Stars, UserAge } from '@_'
import { _ } from '@stores'
import { simpleTime } from '@utils'
import { useNavigation } from '@utils/hooks'
import { EVENT } from './ds'
import { getTitleSize } from './utils'
import { memoStyles } from './styles'

import type { RatingItem } from '@stores/subject/types'
import type { WithIndex } from '@types'

function Item({ id, avatar, name, time, star, comment }: WithIndex<RatingItem>) {
  const navigation = useNavigation()

  const styles = memoStyles()

  const recent = simpleTime(time).split(' ')?.[0] || ''

  return (
    <View style={styles.container}>
      <Flex>
        <UserStatus userId={id}>
          <Avatar navigation={navigation} size={36} event={EVENT} userId={id} src={avatar} radius />
        </UserStatus>
        <Flex.Item style={_.ml.sm}>
          <Flex>
            <Text size={getTitleSize(name)} bold numberOfLines={1}>
              {name}
            </Text>
            <Flex.Item>
              <UserAge value={id} avatar={avatar} />
            </Flex.Item>
          </Flex>
          <View style={_.mt.xs}>
            {star ? (
              <Stars value={star} size={10} extraText={` · ${recent}`} />
            ) : (
              <Text size={10} lineHeight={12} type='sub' bold>
                {recent}
              </Text>
            )}
          </View>
        </Flex.Item>
      </Flex>
      {!!comment && (
        <Flex>
          <Comments style={styles.comment} size={13} numberOfLines={10} selectable value={comment} />
        </Flex>
      )}
    </View>
  )
}

export default observer(Item)
