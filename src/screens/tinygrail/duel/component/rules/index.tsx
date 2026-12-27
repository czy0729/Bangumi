/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 对战规则说明
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import { getMoveColor, MOVE_LABELS } from '../../utils'
import MoveIcon from '../move-icon'
import { EFFECTS } from './ds'
import { memoStyles } from './styles'

function Rules() {
  const styles = memoStyles()
  return (
    <TinygrailScrollView style={styles.modalBody} contentContainerStyle={styles.rules}>
      <Text style={styles.paragraph} type='tinygrailPlain' size={13}>
        点击回合按钮后，双方各自动出 4
        张牌，同一位置的牌两两交锋。彩边标出克制方，箭头指向被克制方。跳过演出只显示本回合结果，不会自动出下一回合。
      </Text>
      <View style={styles.effects}>
        {EFFECTS.map((effect, from) => {
          const to = (from + 1) % 3
          return (
            <View key={effect} style={styles.effect}>
              <MoveIcon move={from} />
              <Text style={stl({ color: getMoveColor(from) })} size={12} bold>
                {MOVE_LABELS[from]}
              </Text>
              <Iconfont name='md-navigate-next' size={14} color={_.colorTinygrailText} />
              <MoveIcon move={to} />
              <Text style={stl({ color: getMoveColor(to) })} size={12} bold>
                {MOVE_LABELS[to]}
              </Text>
              <Text style={styles.effectText} type='tinygrailPlain' size={12} align='right'>
                {effect}
              </Text>
            </View>
          )
        })}
        <Text style={styles.paragraph} type='tinygrailText' size={12}>
          每张克制牌单独计算，结算时按本轮牌数平均。
        </Text>
      </View>
      <Text style={styles.paragraph} type='tinygrailPlain' size={13}>
        第 6 回合起，双方每回合额外掉血。任一方血量归零或打满 8 回合后，剩余血量多的一方获胜。
      </Text>
      <Text style={styles.paragraph} type='tinygrailText' size={12}>
        刮刮乐每局消耗 1 份（₵1,000），结束后可领取角色。免费练习不消耗次数，也不发放奖励。
      </Text>
    </TinygrailScrollView>
  )
}

export default observer(Rules)
