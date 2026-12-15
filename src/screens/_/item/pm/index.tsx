/*
 * @Author: czy0729
 * @Date: 2020-02-02 04:15:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-20 05:29:09
 */
import { useEffect, useMemo, useRef } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Avatar, Component, Flex, Link, Text } from '@components'
import { _ } from '@stores'
import { HTMLDecode } from '@utils'
import { EVENT, FROZEN_FN } from '@constants'
import { InView, Name } from '../../base'
import { ITEM_HEIGHT } from './ds'
import { memoStyles } from './styles'

import type { LinkProps } from '@components'
import type { TimerRef } from '@types'
import type { Props as ItemPMProps } from './types'
export type { ItemPMProps }

export const ItemPM = observer(
  ({
    event = EVENT,
    index,
    id,
    title,
    content,
    avatar,
    name,
    userId,
    time,
    new: isNew,
    onRefresh = FROZEN_FN
  }: ItemPMProps) => {
    const styles = memoStyles()

    // 延迟刷新的定时器, 卸载时清理, 避免组件销毁后仍触发 onRefresh
    const refreshTimer = useRef<TimerRef>(null)
    useEffect(() => () => clearTimeout(refreshTimer.current), [])

    const linkProps: LinkProps<'PM'> = useMemo(
      () => ({
        path: 'PM',
        getParams: () => ({
          id,
          _userId: userId
        }),
        eventId: event.id,
        getEventData: () => ({
          to: 'PM',
          ...event.data
        }),
        onPress: () => {
          if (!isNew) return

          refreshTimer.current = setTimeout(() => {
            onRefresh()
          }, 4000)
        }
      }),
      [event.data, event.id, id, isNew, onRefresh, userId]
    )

    const right = useMemo(
      () => (
        <Text type='sub' size={11} lineHeight={15} bold>
          {'  '}
          {time}
        </Text>
      ),
      [time]
    )

    return (
      <Component id='item-pm' data-key={id}>
        <Link {...linkProps}>
          <Flex style={styles.container} align='start'>
            <View style={styles.avatar}>
              <InView style={styles.inView} y={ITEM_HEIGHT * (index + 1)}>
                <Avatar key={avatar} userId={userId} name={name} src={avatar} event={event} />
              </InView>
            </View>
            <Flex.Item style={styles.item}>
              <Flex>
                <Flex.Item>
                  <Name
                    userId={userId}
                    type='title'
                    size={13}
                    lineHeight={15}
                    bold
                    showFriend
                    right={right}
                  >
                    {name}
                  </Name>
                  <Text style={_.mt.xs} type='main' bold>
                    {title}
                  </Text>
                  <Flex>
                    <View style={styles.info}>
                      <Text size={13} lineHeight={15}>
                        {HTMLDecode(content)}
                      </Text>
                    </View>
                  </Flex>
                </Flex.Item>
                {isNew && (
                  <Text style={_.ml.sm} type='danger'>
                    new
                  </Text>
                )}
              </Flex>
            </Flex.Item>
          </Flex>
        </Link>
      </Component>
    )
  }
)

export default ItemPM
