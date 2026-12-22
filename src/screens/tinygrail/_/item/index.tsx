/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:51:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 */
import { observer } from 'mobx-react'
import { Flex, flexStyle, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { EVENT } from '@constants'
import { useItemPress } from '@tinygrail/ui/hooks'
import Icon from '../icon'
import Auction from './auction'
import Control from './control'
import Detail from './detail'
import Title from './title'
import { memoStyles } from './styles'

import type { Props } from './types'

function Item(props: Props) {
  const styles = memoStyles()
  const { style, event = EVENT, type, withoutFeedback = false } = props
  const handlePress = useItemPress(props)

  return (
    <Flex style={stl(styles.container, style)} align='start'>
      <Icon
        key={props.id}
        id={props.id}
        monoId={props.monoId}
        name={props.name}
        icon={props.icon}
        size={props.size}
        radius={props.radius}
        event={event}
        style={_.mt.md}
      />
      <Flex.Item>
        <Flex align='start'>
          <Flex.Item style={_.mr.sm}>
            <Touchable
              style={stl(flexStyle({ align: 'start' }), styles.item)}
              withoutFeedback={withoutFeedback}
              onPress={handlePress}
            >
              <Flex.Item>
                <Title
                  rank={props.rank}
                  topWeekRank={props.topWeekRank}
                  name={props.name}
                  level={props.level}
                  cLevel={props.cLevel}
                  crown={props.crown}
                />
                <Detail {...props} />
              </Flex.Item>
              {type === 'auction' && (
                <Auction price={props.price} state={props.state} amount={props.amount} />
              )}
            </Touchable>
          </Flex.Item>
        </Flex>
      </Flex.Item>
      <Control {...props} />
    </Flex>
  )
}

export default observer(Item)
