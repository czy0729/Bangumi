/*
 * @Author: czy0729
 * @Date: 2019-09-11 15:01:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, LinearGradient, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { formatNumber, stl, toFixed } from '@utils'
import { useStableFn } from '@utils/hooks'
import { GrailOrbitMark, Status } from '@tinygrail/ui'
import { memoStyles as commonStyles } from '../../styles'
import { DEPTH_LEVELS, barGradient, styles } from './styles'

import type { Ctx } from '../../types'
import type { BarProps, LevelProps, Props } from './types'

export const QuantityBar = observer(function QuantityBar({
  side,
  width,
  color,
  pressed
}: BarProps) {
  const ui = commonStyles()
  if (!(width > 0)) return null

  const tint = color ?? _.select('rgb(100, 108, 120)', 'rgb(175, 184, 196)')
  return (
    <View style={stl(styles.bar, { width: `${width}%` })} pointerEvents='none'>
      <LinearGradient {...barGradient(tint)} style={stl(styles.fill, pressed && styles.pressed)} />
      <View
        style={stl(styles.cut, side === 'bid' ? styles.bidCut : styles.askCut, {
          borderLeftColor: ui.page.backgroundColor
        })}
      />
    </View>
  )
})

const Level = observer(function Level({ side, price, amount, width, isMine }: LevelProps) {
  const { $ } = useStore<Ctx>()
  const [pressed, setPressed] = useState(false)
  const ui = commonStyles()
  const color = side === 'bid' ? _.colorBid : _.colorAsk
  const value = toFixed(price, 2)
  const onPressIn = useStableFn(() => setPressed(true))
  const onPressOut = useStableFn(() => setPressed(false))
  const onPress = useStableFn(() => $.changeValue(value, amount))

  return (
    <View style={styles.level}>
      {isMine && <GrailOrbitMark style={styles.mark} color={color} />}
      <Touchable
        style={styles.row}
        withoutFeedback
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={onPress}
      >
        <QuantityBar side={side} width={width} color={color} pressed={pressed} />
        <Flex.Item>
          <Text style={ui.number} type={side} size={12} lineHeight={16}>
            {value}
          </Text>
        </Flex.Item>
        <Text style={ui.number} type='tinygrailText' size={12} lineHeight={16}>
          {formatNumber(amount, 0)}
        </Text>
      </Touchable>
    </View>
  )
})

/** 五档盘口 */
function Depth({ side }: Props) {
  const { $ } = useStore<Ctx>()
  const { asks = [], bids = [], _loaded } = $.depth
  if (!_loaded) return null

  const isBid = side === 'bid'
  const orders = isBid ? $.userLogs.bids : $.userLogs.asks
  const source = isBid ? bids : asks
  // 冰山挂单优先，最优价紧邻现价。
  const sorted = source.slice().sort((a, b) => {
    if (!a.price || !b.price) return Number(!b.price) - Number(!a.price)
    return isBid ? b.price - a.price : a.price - b.price
  })
  // 卖盘深度分母在总量上另计五档外的挂单量。
  const denominator = sorted.reduce((sum, item, index) => {
    return sum + (!isBid && index >= DEPTH_LEVELS ? item.amount * 2 : item.amount)
  }, 0)
  let cumulative = 0
  const rows = sorted.slice(0, DEPTH_LEVELS).map((item, index) => {
    cumulative += item.amount
    const width = denominator > 0 ? (cumulative / denominator) * 100 : 0
    const rounded = toFixed(item.price, 0)
    const isMine = orders.some(order => toFixed(order.price, 0) === rounded)

    return (
      <Level
        key={`${item.price}-${index}`}
        side={side}
        price={item.price}
        amount={item.amount}
        width={width}
        isMine={isMine}
      />
    )
  })

  return (
    <>
      {!isBid && (
        <Flex style={styles.header} justify='between'>
          <Text type='tinygrailText' size={11}>
            价格
          </Text>
          <Status id={$.monoId} showMenu gems />
          <Text type='tinygrailText' size={11}>
            数量
          </Text>
        </Flex>
      )}
      <Flex
        style={styles.list}
        direction='column'
        align='stretch'
        justify={isBid ? 'start' : 'end'}
      >
        {isBid ? rows : rows.reverse()}
      </Flex>
    </>
  )
}

/** 现价与发行价 */
export const Current = observer(function Current() {
  const { $ } = useStore<Ctx>()
  if (!$.depth._loaded) return null

  const ui = commonStyles()
  const { current, fluctuation } = $.chara
  const color = fluctuation > 0 ? 'bid' : fluctuation < 0 ? 'ask' : 'tinygrailPlain'

  return (
    <Flex justify='between'>
      <Touchable style={styles.current} onPress={() => $.changeValue(toFixed(current, 2))}>
        <Text
          style={ui.number}
          type={color}
          size={18}
          lineHeight={22}
          numberOfLines={1}
          adjustsFontSizeToFit
          bold
        >
          {toFixed(current, 2)}
        </Text>
      </Touchable>
      {!!$.issuePrice && (
        <Text style={ui.number} type='tinygrailText' size={10}>
          发行价 {toFixed($.issuePrice, 0)}
        </Text>
      )}
    </Flex>
  )
})

export default observer(Depth)
