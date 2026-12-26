/*
 * @Author: czy0729
 * @Date: 2019-09-11 17:52:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { formatNumber } from '@utils'
import { useStableFn } from '@utils/hooks'
import { GrailSlider } from '@tinygrail/ui'
import { memoStyles as commonStyles } from '../../../styles'
import { styles } from './styles'

import type { Ctx } from '../../../types'

export const Balance = observer(function Balance() {
  const { $ } = useStore<Ctx>()
  const ui = commonStyles()

  return (
    <Flex justify='between'>
      <Text type='tinygrailText' size={12} lineHeight={16}>
        可用
      </Text>
      <Text style={ui.number} type='tinygrailPlain' size={12} lineHeight={16} shrink>
        {$.isBid ? formatNumber($.assets.balance, 2, $.short) : `${$.userLogs.amount} 股`}
      </Text>
    </Flex>
  )
})

/** 数量滑块 */
function Slider() {
  const { $ } = useStore<Ctx>()
  const ui = commonStyles()
  const handleMax = useStableFn(() => $.changeAmount($.max))

  return (
    <Flex>
      <Flex.Item>
        <GrailSlider
          label={$.isBid ? '买入数量' : '卖出数量'}
          value={$.state.amount}
          max={$.max}
          color={$.isBid ? _.colorBid : _.colorAsk}
          onChange={$.changeAmount}
        />
      </Flex.Item>
      <Touchable
        style={styles.max}
        accessibilityRole='button'
        accessibilityLabel='填入最大数量'
        onPress={handleMax}
      >
        <Text style={ui.accent} size={12}>
          最大
        </Text>
      </Touchable>
    </Flex>
  )
}

export const Summary = observer(function Summary() {
  const { $ } = useStore<Ctx>()
  const ui = commonStyles()
  const { value, amount } = $.state

  return (
    <>
      <Flex style={styles.range} justify='between'>
        <Text type='tinygrailText' size={11} lineHeight={16}>
          0
        </Text>
        <Text style={ui.number} type='tinygrailText' size={11} lineHeight={16}>
          {formatNumber($.max, 0)}
        </Text>
      </Flex>
      <Flex style={styles.total}>
        <Text type='tinygrailText' size={12}>
          交易额
        </Text>
        <Flex.Item>
          <Text style={ui.number} type='tinygrailPlain' size={12} align='right' bold>
            {amount === 0 ? '--' : formatNumber(amount * Number(value), 2, $.short)}
          </Text>
        </Flex.Item>
      </Flex>
    </>
  )
})

export default observer(Slider)
