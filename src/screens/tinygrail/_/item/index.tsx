/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:51:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 19:00:00
 */
import { observer } from 'mobx-react'
import { Flex, flexStyle, Touchable } from '@components'
import { _, useStore } from '@stores'
import { stl } from '@utils'
import { stripCharacterPrefix, toCharacterId } from '@utils/app/tinygrail'
import { t } from '@utils/fetch'
import { EVENT } from '@constants'
import Icon from '../icon'
import Auction from './auction'
import Control from './control'
import Detail from './detail'
import Title from './title'
import { getOnPress } from './utils'
import { memoStyles } from './styles'

import type { Ctx, Props } from './types'

function Item(props: Props) {
  const { $, navigation } = useStore<Ctx>()

  const styles = memoStyles()

  const { style, id, monoId, event = EVENT, type, end, withoutFeedback = false } = props
  const handlePress = () => {
    if (!!end) {
      // ICO 不受复写 go 参数影响跳转
      const charaId = toCharacterId(monoId || id)
      t(event.id, {
        to: 'TinygrailICODeal',
        monoId: stripCharacterPrefix(monoId || id),
        ...event.data
      })

      navigation.push('TinygrailICODeal', {
        monoId: `character/${charaId}`
      })
      return
    }

    const go = props.go || $.state.go
    const idValue = type === 'auction' || type === 'valhall' ? monoId || id : id
    if (go) {
      getOnPress(idValue, go, navigation, event.id, event.data, props)()
      return
    }

    const charaId = toCharacterId(idValue)
    t(event.id, {
      to: 'TinygrailDeal',
      monoId: stripCharacterPrefix(idValue),
      ...event.data
    })

    navigation.push('TinygrailDeal', {
      monoId: `character/${charaId}`
    })
  }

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
