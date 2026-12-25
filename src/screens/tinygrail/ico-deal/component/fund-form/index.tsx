/*
 * @Author: czy0729
 * @Date: 2019-09-20 22:05:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 09:30:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { _, useStore } from '@stores'
import { decimal, formatNumber } from '@utils'
import { GrailInput, GrailSubmit, COLOR_FUND_BAR, SLIDER_CAPTION } from '@tinygrail/ui'
import GrailSlider from '@tinygrail/ui/slider'
import { AMOUNT_MIN, AMOUNT_STEP } from '../../ds'
import { FUND_FORM_SLOT } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function FundForm() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()

  const { loading, amount, amountText } = $.state
  const { balance = 0 } = $.assets
  const maxAmount = balance < AMOUNT_MIN ? AMOUNT_MIN : Number(balance)
  const insufficient = amount > balance

  return (
    <View style={styles.section}>
      <View style={styles.card}>
        <View style={styles.panel}>
          <Flex style={styles.inputRow} align='center'>
            <View style={styles.inputBox}>
              <GrailInput
                keyboardType='numeric'
                value={amountText}
                placeholder={String(AMOUNT_MIN)}
                maxLength={FUND_FORM_SLOT.amountDigits}
                onChangeText={$.changeAmount}
              />
            </View>
            <GrailSubmit
              style={styles.submit}
              title='注资'
              tone='green'
              showIcon={false}
              loading={loading}
              onPress={$.submit}
            />
          </Flex>

          <GrailSlider
            label='注资金额'
            value={amount}
            min={AMOUNT_MIN}
            max={maxAmount}
            step={AMOUNT_STEP}
            color={_.select(...COLOR_FUND_BAR)}
            onChange={$.changeSlider}
          />

          <Flex style={styles.captionRow} justify='between' align='center'>
            <Flex style={styles.captionLeft}>
              <Text style={styles.secondary} {...SLIDER_CAPTION}>
                可用余额
              </Text>
              <Text style={styles.balance} {...SLIDER_CAPTION}>
                ₵{formatNumber(balance, 0, $.short)}
              </Text>
              {!!insufficient && (
                <Text style={styles.warning} {...SLIDER_CAPTION}>
                  余额不足
                </Text>
              )}
            </Flex>
            {!!$.invested && (
              <Text style={styles.invested} {...SLIDER_CAPTION}>
                已注资 ₵{decimal($.invested)}
              </Text>
            )}
          </Flex>
        </View>
      </View>
    </View>
  )
}

export default observer(FundForm)
